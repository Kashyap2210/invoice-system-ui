import { Box, Button, TextField } from "@mui/material";
import axios, { type AxiosResponse } from "axios";
import {
  UserRolesEnum,
  type IUserCreateDto,
  type IUserEntity,
} from "invoice-system-common";
import { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import type { IUserCreateFormProps } from "../interfaces/props/user.props.interface";
import { useNavigate } from "react-router";
import { getWebBaseUrl } from "../helpers/constants";

const userInitialFormData = {
  name: "John Doe",
  username: "john.doe",
  password: "lorem-ipsum",
  contactNo: "+91 9876543210",
  emailId: "john.doe@example.com",
  organizationId: 1,
  emergencyContactName: "Jane Doe",
  emergencyContactNo: "+91 9123456780",
  emergencyContactEmail: "jane.doe@example.com",
  emergencyContactRelation: "Sister",
  address: "123 MG Road, Indiranagar",
  city: "Bengaluru",
  state: "Karnataka",
  country: "India",
  zipCode: "560038",
  aadharNo: "1234 5678 9012",
  panNo: "ABCDE1234F",
  isResponsiblePerson: true,
  role: UserRolesEnum.STAFF,
};

export default function UserCreateForm({ setUser }: IUserCreateFormProps) {
  const [formData, setFormData] = useState<IUserCreateDto>(userInitialFormData);
  const [aadharFile, setAadharFile] = useState<File | null>(null);
  const [panFile, setPanFile] = useState<File | null>(null);
  const navigate = useNavigate();
  const { user, accessToken, organization } = useAuth();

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

      // console.log("formData", formData);
      const newUser: AxiosResponse<IUserEntity> = await axios.post(
        `${getWebBaseUrl()}/user`,
        data,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      setUser((prev: IUserEntity[]) => [...prev, newUser.data]);
      alert("User created successfully!");
      setFormData(userInitialFormData);
      setAadharFile(null);
      setPanFile(null);
      if (!user) {
        alert("Please Login Using New User Account!");
        navigate("/");
      }
    } catch (error) {
      console.error("Failed to create user", error);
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
