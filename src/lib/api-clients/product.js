import { privateAxios } from "@/lib/axios";

export const getProducts = async () => {
  try {
    const response = await privateAxios.get("/products");
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};
