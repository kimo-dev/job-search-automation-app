import { UserCV } from "@/generated/prisma/client";
import { MapUserCVResponse, ParsedCvData } from "@/mappers/cv-mapper";

describe("MapUserCVResponse", () => {
  const mapper = new MapUserCVResponse();

  it("combines parsed data with saved CV metadata", () => {
    const createdAt = new Date("2024-01-15T12:00:00.000Z");

    const savedCV = {
      id: "9f8df8dd-b4c1-4e72-8fa7-4f87d39b02ab",
      fileUrl: "/storage/uploads/cv/233cadcd-5889-4e89-bd6f-fe54ea108afb/cv.pdf",
      createdAt,
    } as UserCV;

    const parsedData: ParsedCvData = {
      skills: [
        {
          skill_name: "TypeScript",
          profiency: "Advanced",
          years_exp: 4,
        },
      ],
      experiences: [
        {
          company_name: "Acme",
          job_title: "Developer",
          start_date: new Date(Date.UTC(2020, 0, 1)),
          end_date: null,
          is_current: true,
          description: "Built APIs",
        },
      ],
      educations: [],
      certifications: [],
    };

    expect(
      mapper.map({
        savedCV,
        parsedData,
      }),
    ).toEqual({
      skills: parsedData.skills,
      experiences: parsedData.experiences,
      educations: [],
      certifications: [],
      id: "9f8df8dd-b4c1-4e72-8fa7-4f87d39b02ab",
      file_url: "/storage/uploads/cv/233cadcd-5889-4e89-bd6f-fe54ea108afb/cv.pdf",
      createdAt,
    });
  });

  it("preserves empty parsed arrays", () => {
    const savedCV = {
      id: "9f8df8dd-b4c1-4e72-8fa7-4f87d39b02ab",
      fileUrl: "/storage/uploads/cv/233cadcd-5889-4e89-bd6f-fe54ea108afb/cv.pdf",
      createdAt: new Date("2024-02-01T00:00:00.000Z"),
    } as UserCV;

    const parsedData: ParsedCvData = {
      skills: [],
      experiences: [],
      educations: [],
      certifications: [],
    };

    const result = mapper.map({
      savedCV,
      parsedData,
    });

    expect(result).toEqual({
      skills: [],
      experiences: [],
      educations: [],
      certifications: [],
      id: "9f8df8dd-b4c1-4e72-8fa7-4f87d39b02ab",
      file_url: "/storage/uploads/cv/233cadcd-5889-4e89-bd6f-fe54ea108afb/cv.pdf",
      createdAt: savedCV.createdAt,
    });
  });
});