jest.mock("pdf-parse/worker", () => ({}));
jest.mock("pdf-parse", () => ({ PDFParse: jest.fn() }));
jest.mock("mammoth", () => ({
  __esModule: true,
  default: { extractRawText: jest.fn() },
}));
jest.mock("word-extractor", () => jest.fn());

import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import WordExtractor from "word-extractor";
import { CVParsingException } from "@/exceptions/cvParsingException";
import { CVParser } from "@/utils/cvParser";

const mockGetText = jest.fn();
const mockDestroy = jest.fn();
const mockExtractWord = jest.fn();

const mockedPDFParse = jest.mocked(PDFParse);
const mockedMammothExtract = jest.mocked(mammoth.extractRawText);
const mockedWordExtractor = jest.mocked(WordExtractor);

const buffer = Buffer.from("test file contents");

function makeFile(name: string): File {
  return { name } as File;
}

beforeEach(() => {
  jest.clearAllMocks();

  mockedPDFParse.mockImplementation(
    () =>
      ({
        getText: mockGetText,
        destroy: mockDestroy,
      }) as unknown as InstanceType<typeof PDFParse>,
  );

  mockedWordExtractor.mockImplementation(
    () =>
      ({
        extract: mockExtractWord,
      }) as unknown as InstanceType<typeof WordExtractor>,
  );
});

describe("CVParser.parseCvData", () => {
  it("extracts text from a PDF and destroys the parser", async () => {
    mockGetText.mockResolvedValue({ text: "PDF CV text" });

    await expect(
      CVParser.parseCvData(makeFile("candidate.pdf"), buffer),
    ).resolves.toBe("PDF CV text");

    expect(mockedPDFParse).toHaveBeenCalledWith({ data: buffer });
    expect(mockDestroy).toHaveBeenCalledTimes(1);
  });

  it("destroys the PDF parser if PDF text extraction fails", async () => {
    mockGetText.mockRejectedValue(new Error("PDF extraction failed"));

    await expect(
      CVParser.parseCvData(makeFile("candidate.pdf"), buffer),
    ).rejects.toThrow("PDF extraction failed");

    expect(mockDestroy).toHaveBeenCalledTimes(1);
  });

  it("extracts raw text from a DOCX file", async () => {
    mockedMammothExtract.mockResolvedValue({
      value: "DOCX CV text",
      messages: [],
    });

    await expect(
      CVParser.parseCvData(makeFile("candidate.docx"), buffer),
    ).resolves.toBe("DOCX CV text");

    expect(mockedMammothExtract).toHaveBeenCalledWith({ buffer });
  });

  it("extracts the body from a DOC file", async () => {
    mockExtractWord.mockResolvedValue({
      getBody: () => "DOC CV text",
    });

    await expect(
      CVParser.parseCvData(makeFile("candidate.doc"), buffer),
    ).resolves.toBe("DOC CV text");

    expect(mockedWordExtractor).toHaveBeenCalledTimes(1);
    expect(mockExtractWord).toHaveBeenCalledWith(buffer);
  });

  it("handles uppercase file extensions", async () => {
    mockGetText.mockResolvedValue({ text: "PDF CV text" });

    await expect(
      CVParser.parseCvData(makeFile("candidate.PDF"), buffer),
    ).resolves.toBe("PDF CV text");
  });

  it("throws CVParsingException for unsupported extensions", async () => {
    await expect(
      CVParser.parseCvData(makeFile("candidate.txt"), buffer),
    ).rejects.toThrow(CVParsingException);

    await expect(
      CVParser.parseCvData(makeFile("candidate.txt"), buffer),
    ).rejects.toThrow("Unsupported file type");
  });

  it("throws CVParsingException when extracted text is empty", async () => {
    mockGetText.mockResolvedValue({ text: "   \n\t" });

    await expect(
      CVParser.parseCvData(makeFile("candidate.pdf"), buffer),
    ).rejects.toThrow(CVParsingException);

    await expect(
      CVParser.parseCvData(makeFile("candidate.pdf"), buffer),
    ).rejects.toThrow("Could not extract text from CV");
  });

  it("propagates DOCX extraction errors", async () => {
    mockedMammothExtract.mockRejectedValue(new Error("DOCX extraction failed"));

    await expect(
      CVParser.parseCvData(makeFile("candidate.docx"), buffer),
    ).rejects.toThrow("DOCX extraction failed");
  });

  it("propagates DOC extraction errors", async () => {
    mockExtractWord.mockRejectedValue(new Error("DOC extraction failed"));

    await expect(
      CVParser.parseCvData(makeFile("candidate.doc"), buffer),
    ).rejects.toThrow("DOC extraction failed");
  });
});

describe("CVParser.removeBulletPrefix", () => {
  it.each(["•", "*", "▪", "◦", "‣", "-"])(
    "removes a %s bullet prefix",
    (bullet) => {
      expect(CVParser.removeBulletPrefix(`  ${bullet} Example text `)).toBe(
        "Example text",
      );
    },
  );

  it("trims a line with no bullet prefix", () => {
    expect(CVParser.removeBulletPrefix("  Example text  ")).toBe("Example text");
  });
});

describe("CVParser.findSectionHeading", () => {
  it("recognizes a section heading and returns no inline content", () => {
    expect(CVParser.findSectionHeading("Skills")).toEqual({
      section: "skills",
      inlineContent: "",
    });
  });

  it("recognizes a heading with inline content", () => {
    expect(
      CVParser.findSectionHeading("Certifications: CCNA Cisco Certificate"),
    ).toEqual({
      section: "certifications",
      inlineContent: "CCNA Cisco Certificate",
    });
  });

  it("recognizes a heading after a bullet prefix", () => {
    expect(CVParser.findSectionHeading("• Skills")).toEqual({
      section: "skills",
      inlineContent: "",
    });
  });

  it("returns null for a line that is not a heading", () => {
    expect(CVParser.findSectionHeading("Built internal tools")).toBeNull();
  });
});

describe("CVParser.isPdfPageFooter", () => {
  it.each(["-- 1 of 2 --", "-- 12 of 12 --", "-- 3 OF 10 --"])(
    "recognizes the footer %s",
    (line) => {
      expect(CVParser.isPdfPageFooter(line)).toBe(true);
    },
  );

  it.each(["1 of 2", "-- page 1 --", "not a footer"])(
    "does not recognize %s as a footer",
    (line) => {
      expect(CVParser.isPdfPageFooter(line)).toBe(false);
    },
  );
});

describe("CVParser.parseCvSections", () => {
  it("parses content under each recognized heading", () => {
    const result = CVParser.parseCvSections(
      [
        "Skills",
        "TypeScript",
        "Experience",
        "Software Engineer at Example Co.",
        "Education",
        "BSc Computer Science",
        "Certifications",
        "AWS Certified Developer",
      ].join("\n"),
    );

    expect(result).toEqual({
      skills: ["TypeScript"],
      experiences: ["Software Engineer at Example Co."],
      educations: ["BSc Computer Science"],
      certifications: ["AWS Certified Developer"],
    });
  });

  it("stores inline heading content in its section", () => {
    const result = CVParser.parseCvSections(
      "Certifications: CCNA Cisco Certificate",
    );

    expect(result.certifications).toEqual(["CCNA Cisco Certificate"]);
  });

  it("ignores text before the first recognized heading", () => {
    const result = CVParser.parseCvSections(
      "Candidate name\nSkills\nTypeScript",
    );

    expect(result.skills).toEqual(["TypeScript"]);
    expect(result.experiences).toEqual([]);
  });

  it("skips blank lines and PDF page footers", () => {
    const result = CVParser.parseCvSections(
      ["Experience", "", "Role at Example Co.", "-- 1 of 2 --", "More work"].join(
        "\n",
      ),
    );

    expect(result.experiences).toEqual([
      "Role at Example Co.",
      "More work",
    ]);
  });

  it("normalizes carriage returns", () => {
    const result = CVParser.parseCvSections(
      "Skills\r\nTypeScript\r\nJavaScript",
    );

    expect(result.skills).toEqual(["TypeScript", "JavaScript"]);
  });

  it("starts collecting under the most recently encountered section heading", () => {
    const result = CVParser.parseCvSections(
      "Skills\nTypeScript\nExperience\nEngineer",
    );

    expect(result.skills).toEqual(["TypeScript"]);
    expect(result.experiences).toEqual(["Engineer"]);
  });

  it("preserves bullet prefixes on section content lines", () => {
    const result = CVParser.parseCvSections("Skills\n• TypeScript");

    expect(result.skills).toEqual(["• TypeScript"]);
  });

  it("returns empty arrays when there are no recognized headings", () => {
    expect(CVParser.parseCvSections("Some unsectioned CV text")).toEqual({
      skills: [],
      experiences: [],
      educations: [],
      certifications: [],
    });
  });
});