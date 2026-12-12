import axios from "axios";
import type { AnalysisRequest, AnalysisResponse, UploadResponse } from "./types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api",
  timeout: 120_000,
});

function errorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return "Unexpected error.";
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => `${d.loc?.at(-1)}: ${d.msg}`).join("; ");
  }
  return error.response ? "Request failed." : "Cannot reach the backend.";
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) error.message = errorMessage(error);
    return Promise.reject(error);
  },
);

export const uploadDataset = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post<UploadResponse>("/upload", formData);
  return response.data;
};

export const runAnalysis = async (
  params: AnalysisRequest,
): Promise<AnalysisResponse> => {
  const response = await api.post<AnalysisResponse>("/analyze", params);
  return response.data;
};
