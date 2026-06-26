import API from "../api/api";

export const loginUser = async (data: {
  email: string;
  password: string;
}) => {
  const response = await API.post(
    "/auth/login",
    data
  );

  return response.data;
};