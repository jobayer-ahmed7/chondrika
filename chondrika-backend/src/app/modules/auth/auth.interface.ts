export interface ILoginUser {
    email: string;
    password: string;
}

export interface IGoogleLoginPayload {
    name: string;
    email: string;
    avatar?: string;
}   