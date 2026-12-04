import { JobTypeMapping } from "@/mappers/job-mapper";


describe("JobTypeMapping", () => {
  let mapper: JobTypeMapping;

  beforeEach(() => {
    mapper = new JobTypeMapping();
  });

  describe("map", () => {
    it.each([
      ["full-time", "FULL_TIME"],
      ["part-time", "PART_TIME"],
      ["contract", "CONTRACT"],
      ["internship", "INTERNSHIP"],
    ] as const)(
      "should map %s to %s",
      (input, expected) => {
        expect(mapper.map(input)).toBe(expected);
      }
    );

    it("should return undefined when job type is undefined", () => {
      expect(mapper.map(undefined)).toBeUndefined();
    });
  });
});