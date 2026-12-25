import { Box, Button, TextField } from "@mui/material";
import axios, { type AxiosResponse } from "axios";
import {
  EntityList,
  UserModel,
  UserRolesEnum,
  type IUserCreateDto,
  type IUserEntity,
  type Nullable,
} from "invoice-system-common";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthProvider";

import { appRootStore } from "../custom-state-store/app-root-store";
import api from "../helpers/axiosInstance";
import { getWebBaseUrl } from "../helpers/constants";
import { ToasterMessage } from "../helpers/toaster-messages.enum";

const userInitialFormData = {
  name: "",
  username: "",
  password: "",
  contactNo: "",
  emailId: "",
  organizationId: 0,
  emergencyContactName: "",
  emergencyContactNo: "",
  emergencyContactEmail: "",
  emergencyContactRelation: "",
  address: "",
  city: "",
  state: "",
  country: "",
  zipCode: "",
  aadharNo: "",
  panNo: "",
  isResponsiblePerson: false,
  role: UserRolesEnum.OWNER,
};

export default function UserCreateForm() {
  const [formData, setFormData] = useState<IUserCreateDto>(userInitialFormData);
  const [aadharFile, setAadharFile] = useState<Nullable<File>>(null);
  const [panFile, setPanFile] = useState<Nullable<File>>(null);
  const navigate = useNavigate();
  const { user, accessToken, organization } = useAuth();

  const userStore = appRootStore.getStore(EntityList.USER);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      if (name === "aadharFile") setAadharFile(files[0]);
      if (name === "panFile") setPanFile(files[0]);
    }
  };

  const handleSubmit = async () => {
    try {
      const isResponsiblePersonForOrg =
        formData.role === UserRolesEnum.OWNER ? true : false;
      // console.log("organization?.id", organization?.id);
      // console.log("user", user);
      const data = new FormData();
      // throw new Error("Error");
      // console.log("user?.organizationId", user?.organizationId);
      // console.log("organization?.id", organization?.id);
      Object.entries({
        ...formData,
        isResponsiblePerson: isResponsiblePersonForOrg,
        organizationId: user?.organizationId ?? organization?.id,
      }).forEach(([key, value]) => {
        data.append(key, value as string);
      });
      if (aadharFile) data.append("aadharFile", aadharFile);
      if (panFile) data.append("panFile", panFile);

      console.log("formData", formData);
      const newUser: AxiosResponse<IUserEntity> = await api.post(
        `${getWebBaseUrl()}/user`,
        data,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      console.log("newUser", newUser);
      // setUser((prev: IUserEntity[]) => [...prev, newUser.data]);
      userStore.set(UserModel.populateFromEntity(newUser.data));
      setFormData(userInitialFormData);
      setAadharFile(null);
      setPanFile(null);
      if (!user) {
        toast.success(ToasterMessage.USER_CREATED);
        navigate("/");
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // Read backend error message if it exists
        // const backendMessage = error.response?.data?.message;
        console.error("Axios Error Response:", error.response);
        toast.error(
          error.response?.data.message ?? ToasterMessage.USER_CREATION_FAILED,
        );
      } else {
        console.error("Unexpected Error:", error);
        toast.error("Something went wrong.");
      }
    }
  };

  return (
    <Box display="flex" flexDirection="column" gap={2} mb={4}>
      <TextField
        label="Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
      />
      <TextField
        label="Username"
        name="username"
        value={formData.username}
        onChange={handleChange}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        value={formData.password}
        onChange={handleChange}
      />
      <TextField
        label="Contact No"
        name="contactNo"
        value={formData.contactNo}
        onChange={handleChange}
      />
      <TextField
        label="Email ID"
        name="emailId"
        value={formData.emailId}
        onChange={handleChange}
      />
      {/* <TextField
        label="Organization ID"
        name="organizationId"
        type="number"
        value={formData.organizationId}
        onChange={handleChange}
      /> */}
      <TextField
        label="Emergency Contact Name"
        name="emergencyContactName"
        value={formData.emergencyContactName}
        onChange={handleChange}
      />
      <TextField
        label="Emergency Contact No"
        name="emergencyContactNo"
        value={formData.emergencyContactNo}
        onChange={handleChange}
      />
      <TextField
        label="Emergency Contact Email"
        name="emergencyContactEmail"
        value={formData.emergencyContactEmail}
        onChange={handleChange}
      />
      <TextField
        label="Emergency Contact Relation"
        name="emergencyContactRelation"
        value={formData.emergencyContactRelation}
        onChange={handleChange}
      />
      <TextField
        label="Address"
        name="address"
        value={formData.address}
        onChange={handleChange}
      />
      <TextField
        label="City"
        name="city"
        value={formData.city}
        onChange={handleChange}
      />
      <TextField
        label="State"
        name="state"
        value={formData.state}
        onChange={handleChange}
      />
      <TextField
        label="Country"
        name="country"
        value={formData.country}
        onChange={handleChange}
      />
      <TextField
        label="Zip Code"
        name="zipCode"
        value={formData.zipCode}
        onChange={handleChange}
      />
      <TextField
        label="Aadhar No"
        name="aadharNo"
        value={formData.aadharNo}
        onChange={handleChange}
      />
      {/* <TextField
        label="Aadhar URL"
        name="aadharUrl"
        value={formData.aadharUrl}
        onChange={handleChange}
      /> */}
      <TextField
        label="PAN No"
        name="panNo"
        value={formData.panNo}
        onChange={handleChange}
      />
      {/* <TextField
        label="PAN URL"
        name="panUrl"
        value={formData.panUrl}
        onChange={handleChange}
      /> */}
      {/* <TextField
        label="Is Responsible Person"
        name="isResponsiblePerson"
        type="checkbox"
        checked={formData.isResponsiblePerson}
        onChange={(e) =>
          setFormData({ ...formData, isResponsiblePerson: e.target.checked })
        }
      /> */}
      <TextField
        label="Role"
        name="role"
        value={formData.role}
        onChange={handleChange}
      />

      <Button>
        <input type="file" name="aadharFile" onChange={handleFileChange} />
      </Button>
      <Button>
        <input type="file" name="panFile" onChange={handleFileChange} />
      </Button>

      <Button variant="contained" color="primary" onClick={handleSubmit}>
        Create User
      </Button>
    </Box>
  );
}
