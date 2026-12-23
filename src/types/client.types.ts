export type AuthCardProps = {
    title: string;
    description: string;
    children: React.ReactNode;
    footer: React.ReactNode;
}

export type LoginResponse = {
  success: true;
  message: string;
  user: {
    id: string | number;
    email: string;
    role: string;
    first_name?: string;
    last_name?: string;
  };
};

export type RegisterResponse = {
  success: true;
  message: string;
  user: {
    id: string | number;
    email: string;
    first_name: string;
    last_name: string;
  };
};

export type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "textarea" | "select" | "checkbox";
  required?: boolean;
  options?: string[];
};


export type Profile = {
  cvEmail: string;
  title?: string;
  position?: string;
  yearsExp?: number;
  bio?: string;
  githubUrl?: string;
  linkedinUrl?: string;
};

export const emptyProfile: Profile = {
  cvEmail: "",
  title: "",
  position: "",
  yearsExp: undefined,
  bio: "",
  githubUrl: "",
  linkedinUrl: "",
};


export type ResourcePageProps = {
  title: string;
  endpoint: string;
  fields: Field[];
};

export type ResourceResponse<T> = {
  success: boolean;
  data: T[];
  message?: string;
};

export type CVResourceResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export type ProfileResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export type Cv = { id: string; fileName?: string; fileSize?: number; parsedAt?: string };
export type RecordItem = Record<string, unknown> & { id: string | number };


