import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { TemplateNameEnum } from "invoice-system-common";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthProvider";
import api from "../helpers/axiosInstance";
import { getWebBaseUrl } from "../helpers/constants";
import { ToasterMessage } from "../helpers/toaster-messages.enum";

const OrganizationSignup = () => {
  const [formData, setFormData] = useState({
    name: "",
    responsiblePersonName: "",
    primaryContactNo: "",
    secondaryContactNo: "",
    email: "",
    address: "",
    city: "",
    zipcode: "",
    state: "",
    country: "",
    accountNumber: "",
    ifscCode: "",
    gstNumber: "",
    templateName: TemplateNameEnum.ROYAL_STEEL_FURNITURE, // keep a default or set to "" if optional
    tempPassword: "",
  });

  const { accessToken } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      await api.post(`${getWebBaseUrl()}/organization`, formData, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      toast.success(ToasterMessage.ORGANIZATION_CREATED);
      setFormData({
        name: "",
        responsiblePersonName: "",
        primaryContactNo: "",
        secondaryContactNo: "",
        email: "",
        address: "",
        city: "",
        zipcode: "",
        state: "",
        country: "",
        accountNumber: "",
        ifscCode: "",
        gstNumber: "",
        tempPassword: "",
        templateName: TemplateNameEnum.ROYAL_STEEL_FURNITURE,
      });
      navigate("/");
    } catch (error: any) {
      console.error(error);
      toast.error(ToasterMessage.ORGANIZATION_CREATION_FAILED);
      setErrorMsg(
        error.response?.data?.message || "Failed to create organization."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="flex justify-center items-center min-h-screen bg-gradient-to-tr from-gray-100 to-gray-300">
      <Card sx={{ width: "90%", maxWidth: 700 }}>
        <CardContent>
          <Typography variant="h5" fontWeight={600} mb={2}>
            Organization Signup
          </Typography>

          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              {Object.entries(formData).map(([key, value]) => {
                if (key === "templateName") {
                  return (
                    <Grid key={key} size={{ xs: 12, sm: 6 }}>
                      <TextField
                        select
                        fullWidth
                        label="Template"
                        name={key}
                        value={value}
                        onChange={handleChange}
                      >
                        {Object.values(TemplateNameEnum).map((template) => (
                          <MenuItem key={template} value={template}>
                            {template}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                  );
                }

                return (
                  <Grid key={key} size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label={key
                        .replace(/([A-Z])/g, " $1")
                        .replace(/^./, (s) => s.toUpperCase())}
                      name={key}
                      value={value}
                      onChange={handleChange}
                    />
                  </Grid>
                );
              })}
            </Grid>

            <Box mt={3} display="flex" justifyContent="center">
              <Button
                variant="contained"
                color="primary"
                type="submit"
                disabled={loading}
                sx={{ minWidth: 200 }}
              >
                {loading ? (
                  <CircularProgress size={22} color="inherit" />
                ) : (
                  "Create Organization"
                )}
              </Button>
            </Box>

            {successMsg && (
              <Typography color="green" mt={2} textAlign="center">
                {successMsg}
              </Typography>
            )}
            {errorMsg && (
              <Typography color="red" mt={2} textAlign="center">
                {errorMsg}
              </Typography>
            )}
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default OrganizationSignup;
