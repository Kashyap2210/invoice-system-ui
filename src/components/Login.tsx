import VisibilityIcon from "@mui/icons-material/Visibility";
import axios, { type AxiosResponse } from "axios";
import type { ILoginResponse } from "invoice-system-common";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthProvider";
import { Button, Input } from "@mui/material";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [_responseMessage, setResponseMessage] = useState(""); // State to store backend response message

  const { login } = useAuth();

  const [errors, setErrors] = useState({
    username: false,
    password: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const [_errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    console.log(formData.username.trim().length);
    if (
      formData.username.trim().length === 0 ||
      formData.password.trim().length === 0
    ) {
      setErrors({
        username: false,
        password: false,
      });
    }

    console.log("Form Data Submitted: ", formData);
    try {
      // Send a POST request to the backend
      const response: AxiosResponse<ILoginResponse> = await axios.post(
        "http://localhost:3000/api/auth/login",
        formData
      );
      login(response.data);
      setResponseMessage("Login successful!"); // Display success message
      // setErrorMessage(""); // Clear error message
      navigate("/api");
    } catch (error) {
      console.error("Error submitting the form: ", error);
      // setErrors(true);
      setResponseMessage(""); // Clear success message
      if (axios.isAxiosError(error) && error?.response) {
        if (error) {
          setErrorMessage(error?.response.data.message); // Set error message
          window.alert(error?.response.data.message); // ✅ Show JavaScript alert for error
        } else {
          setErrorMessage("Something went wrong. Please try again.");
        }
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-8 bg-gradient-to-tr from-dutchWine  to-wine">
      {/* <div className="bg-white rounded-sm shadow-2xl shadow-gray-600/20"> */}
      <div className="bg-white  rounded-xl border border-gray-300 shadow-inner">
        <form
          noValidate
          onSubmit={handleSubmit}
          className="border p-8 rounded-lg shadow-lg "
        >
          {/* Username Input */}
          <span className="text-sm">Username</span>
          <Input
            // label="Username"
            name="username"
            placeholder={
              errors.username ? "Username is required" : "Enter username"
            }
            value={formData.username}
            onChange={handleChange}
            className={`border ${
              formData.username.trim().length === 0
                ? "border-red-500"
                : "border-black"
            } bg-white focus:ring-0 w-60 rounded-md mb-6`}
          />
          {/* <br /> */}
          {/* Password Input */}
          <span className="text-sm">Password</span>
          <div className="relative w-60">
            <Input
              type={isPasswordVisible ? "text" : "password"}
              name="password"
              placeholder={
                errors.password ? "Password is required" : "Enter password"
              }
              value={formData.password}
              onChange={handleChange}
              className={`border ${
                formData.password.trim().length === 0
                  ? "border-red-500"
                  : "border-black"
              } bg-white focus:ring-0 w-full rounded-md mb-6 pr-10`} // Add right padding for icon space
            />
            <VisibilityIcon
              className="absolute top-1/2 right-3 transform -translate-y-1/2 cursor-pointer text-gray-500 hover:text-wine"
              onClick={() => setIsPasswordVisible(!isPasswordVisible)}
            />
          </div>

          {/* <br /> */}
          {/* Submit Button */}
          <Button
            // onClick={handleSubmit}
            type="submit"
            className="customButton w-full p-4 border-none"
          >
            Login
          </Button>
        </form>
      </div>

      <Button className="customButton w-60 p-4 border-none">
        <Link style={{ textDecoration: "none", color: "white" }} to="/api">
          Go To HomePage
        </Link>
      </Button>
    </div>
  );
}
