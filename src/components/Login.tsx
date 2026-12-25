import VisibilityIcon from "@mui/icons-material/Visibility";
import { Button, Input } from "@mui/material";
import { type AxiosResponse } from "axios";
import {
  EntityList,
  OrganizationModel,
  OrganizationStatusEnum,
  UserRolesEnum,
  type ILoginDto,
  type ILoginResponse,
} from "invoice-system-common";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthProvider";
import api from "../helpers/axiosInstance";
import { getWebBaseUrl } from "../helpers/constants";
import { RegistryService } from "../helpers/registry.service";
import Loader from "./Loader";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ILoginDto>({
    username: "",
    password: "",
  });
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [_responseMessage, setResponseMessage] = useState("");
  const [_errorMessage, setErrorMessage] = useState("");

  const { login, setOrganizationDetails } = useAuth();

  const navigate = useNavigate();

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isUsernameEmpty = formData.username.trim().length === 0;
    const isPasswordEmpty = formData.password.trim().length === 0;

    setErrors({
      username: isUsernameEmpty,
      password: isPasswordEmpty,
    });

    if (isUsernameEmpty || isPasswordEmpty) return;

    try {
      setLoading(true);

      const response: AxiosResponse<ILoginResponse> = await api.post(
        `${getWebBaseUrl()}/auth`,
        formData
      );

      const data = response.data;

      // Standard user login
      if (data.currentUser) {
        login(data);

        if (data.currentUser.organizationId && data.accessToken) {
          try {
            const organizationService = RegistryService.instance.get(
              EntityList.ORGANIZATION,
            );
            const results = await organizationService.search(data.accessToken, {
              id: [data.currentUser.organizationId],
            });
            if (results[0]) {
              const { users: _users, ...organizationEntity } = results[0];
              setOrganizationDetails(
                OrganizationModel.populateFromEntity(organizationEntity),
              );
            }
          } catch (error) {
            console.error("Failed to cache organization details", error);
          }
        }

        const userRole = data.currentUser.role;
        if (userRole === UserRolesEnum.TOAA) {
          navigate("/superadmin");
        } else if (userRole === UserRolesEnum.OWNER) {
          navigate("/owner");
        } else if (userRole === UserRolesEnum.STAFF) {
          navigate("/staff");
        } else {
          navigate("/");
        }

        setResponseMessage("Login successful!");
        return;
      }

      if (data.organizationDetails) {
        const org = data.organizationDetails;

        login(data);
        if (org.status === OrganizationStatusEnum.PENDING) {
          navigate("/organization-status", { state: { organization: org } });
          return;
        }

        if (org.status === OrganizationStatusEnum.REJECTED) {
          window.alert(
            "Your organization has been rejected. Please contact support."
          );
          return;
        }

        // 🟢 Approved
        if (org.status === OrganizationStatusEnum.APPROVED) {
          // You can check this via the backend or send the count of users in the org
          if (org.users && org.users.length === 0) {
            navigate("/create-owner", { state: { organization: org } });
          } else {
            window.alert(
              "Organization approved. Please log in with your created user credentials."
            );
            navigate("/login");
          }
        }
      }
    } catch (error) {
      setResponseMessage("");
      // if (api.isAxiosError(error) && error?.response) {
      //   setErrorMessage(error.response.data.message || "An error occurred.");
      //   window.alert(error.response.data.message);
      setErrorMessage("Something went wrong. Please try again.");
    }
  };

  if (loading) {
    return <Loader text="Logging in..." />;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-8 bg-gradient-to-tr from-dutchWine to-wine">
      <div className="bg-white border border-gray-300 shadow-inner rounded-xl p-8">
        <form
          noValidate
          onSubmit={handleSubmit}
          className="w-full flex flex-col gap-4"
        >
          {/* Username Input */}
          <div className="flex flex-col">
            <span className="text-sm mb-1">Username</span>
            <Input
              name="username"
              placeholder={
                errors.username ? "Username is required" : "Enter username"
              }
              value={formData.username}
              onChange={handleChange}
              className={`w-60 bg-white rounded-md focus:ring-0 border ${
                errors.username ? "border-red-500" : "border-black"
              }`}
            />
          </div>

          {/* Password Input */}
          <div className="flex flex-col">
            <span className="text-sm mb-1">Password</span>
            <div className="relative w-60">
              <Input
                type={isPasswordVisible ? "text" : "password"}
                name="password"
                placeholder={
                  errors.password ? "Password is required" : "Enter password"
                }
                value={formData.password}
                onChange={handleChange}
                className={`w-full bg-white pr-10 rounded-md focus:ring-0 border ${
                  errors.password ? "border-red-500" : "border-black"
                }`}
              />
              <VisibilityIcon
                className="absolute top-1/2 right-3 transform -translate-y-1/2 cursor-pointer text-gray-500 hover:text-wine"
                onClick={() => setIsPasswordVisible(!isPasswordVisible)}
              />
            </div>
          </div>

          {/* Submit Button */}
          <Button type="submit" className="customButton w-60 p-4 border-none">
            Login
          </Button>
        </form>
      </div>

      <Button className="customButton w-60 p-4 border-none">
        {/* Optional navigation or call-to-action */}
      </Button>
    </div>
  );
}
