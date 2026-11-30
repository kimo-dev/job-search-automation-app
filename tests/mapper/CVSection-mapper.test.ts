import { MapCvSectionsMapper } from "@/mappers/cv-mapper"
import { CvSections, knownSkills } from "@/types/file";

describe("Map cv section mapper test", () => {
    const mapper = new MapCvSectionsMapper();

    it("maps skills, experiences, education, and certifications", () => {
        const skill = knownSkills[0];

        const result = mapper.map({
            skills: [`${skill} Advanced 5 years`],
            experiences: [
                "Acme | Software Engineer | January 2020 - March 2022",
                "• Built and maintained web applications",
            ],
            educations: [
                "Bachelor in Computer Science | Example University | 2020 - 2022",
            ],
            certifications: [
                "Professional Certificate | Training Provider | January 2023",
            ],
        });

        expect(result).toEqual({
            skills: [
                {
                    skill_name: skill,
                    profiency: "Advanced",
                    years_exp: 5,
                },
            ],
            experiences: [
                {
                    company_name: "Acme",
                    job_title: "Software Engineer",
                    start_date: new Date(Date.UTC(2020, 0, 1)),
                    end_date: new Date(Date.UTC(2022, 2, 1)),
                    is_current: false,
                    description: "Built and maintained web applications",
                },
            ],
            educations: [
                {
                    degree: "Bachelor",
                    field_of_study: "Computer Science",
                    institution: "Example University",
                    description: null,
                    grad_date: new Date(Date.UTC(2022, 0, 1)),
                },
            ],
            certifications: [
                {
                    cert_name: "Professional Certificate",
                    issuer: "Training Provider",
                    issued_date: new Date(Date.UTC(2023, 0, 1)),
                },
            ],
        });
    });

    it('parses "Present" when used with a supported full month name', () => {
        const result = mapper.map({
            skills: [],
            experiences: [
                "Acme | Senior Developer | January 2020 - Present",
                "• Mentored engineers",
            ],
            educations: [],
            certifications: [],
        });

        expect(result.experiences).toEqual([
            {
                company_name: "Acme",
                job_title: "Senior Developer",
                start_date: new Date(Date.UTC(2020, 0, 1)),
                end_date: null,
                is_current: true,
                description: "Mentored engineers",
            },
        ]);
    });

    it("keeps experience dates null when the header has no date", () => {
        const result = mapper.map({
            skills: [],
            experiences: [
                "Acme | Developer",
                "• Developed APIs",
            ],
            educations: [],
            certifications: [],
        });

        expect(result.experiences).toEqual([
            {
                company_name: "Acme",
                job_title: "Developer",
                start_date: null,
                end_date: null,
                is_current: false,
                description: "Developed APIs",
            },
        ]);
    });
});