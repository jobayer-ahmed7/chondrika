const BASE_API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface UploadedImageData {
  url: string;
  publicId: string;
  format?: string;
  bytes?: number;
}

export interface UploadApiResponse<T = UploadedImageData> {
  success: boolean;
  message?: string;
  data?: T;
}

export async function uploadSingleImage(
  file: File,
  token?: string
): Promise<UploadApiResponse<UploadedImageData>> {
  try {
    const formData = new FormData();
    formData.append("image", file);

    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/upload/image`, {
      method: "POST",
      headers,
      body: formData,
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error uploading image:", error);
    return {
      success: false,
      message: "ছবি আপলোড করতে সার্ভারের সাথে সংযোগ স্থাপন সম্ভব হয়নি।",
    };
  }
}

export async function uploadMultipleImages(
  files: File[],
  token?: string
): Promise<UploadApiResponse<UploadedImageData[]>> {
  try {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("images", file);
    });

    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/upload/images`, {
      method: "POST",
      headers,
      body: formData,
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error uploading images:", error);
    return {
      success: false,
      message: "ছবিগুলো আপলোড করতে সার্ভারের সাথে সংযোগ স্থাপন সম্ভব হয়নি।",
    };
  }
}
