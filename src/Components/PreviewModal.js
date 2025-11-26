import React, { useEffect, useState } from "react";
import {
    Box,
    Modal,
    Typography,
    Divider,
    Button,
    TextField,
    MenuItem,
    Grid2 as Grid,
    Paper,
    Alert,
    FormControlLabel,
    Checkbox,
    Snackbar
} from "@mui/material";

export default function PreviewModal({
    open,
    onClose,
    previewURL,
    summary,
    importantNoticeText,
}) {

    const [agentReadRecap, setAgentReadRecap] = useState("");
    const [primaryEmail, setPrimaryEmail] = useState("");
    const [primaryPhone, setPrimaryPhone] = useState("");
    const [agentError, setAgentError] = useState("");
    const [emailError, setEmailError] = useState("");
    const [phoneError, setPhoneError] = useState("");
    const [autoPickup, setautoPickup] = useState("");
    const [recordId, setRecordId] = useState("");
    const [showSuccess, setShowSuccess] = useState(false);
    const [isSaving, setIsSaving] = useState(false);



    useEffect(() => {
        const id = window.entity_id;
        // if id is an array, take the first element
        const invoiceId = Array.isArray(id) ? id[0] : id;
        setRecordId(invoiceId);
        console.log("the invoice id is: ", invoiceId);

        window.ZOHO.CRM.API.getRecord({
            Entity: "Invoices",
            approved: "both",
            RecordID: invoiceId
        }).then(function (response) {
            const record = response.data[0];
            setPrimaryEmail(record.Primary_Contact_Email || "");
            setPrimaryPhone(record.Primary_Contact_Phone || "");
            setAgentReadRecap(record.Agent_Read_Recap_of_Summary || "-None-");
            setautoPickup(record.Customer_Requested_Auto_Pickup_email || "");
        });
    }, []);


    const handleSave = () => {
        setAgentError("");
        setEmailError("");
        setPhoneError("");

        let hasError = false;

        if (!agentReadRecap || agentReadRecap === "-None-") {
            setAgentError("This field is mandatory");
            hasError = true;
        } else if (agentReadRecap === "No") {
            setAgentError("You must read the summary of work to the Client and check the box.");
            hasError = true;
        }

        if (!primaryEmail.trim()) {
            setEmailError("This field is mandatory");
            hasError = true;
        }

        if (!primaryPhone.trim()) {
            setPhoneError("This field is mandatory");
            hasError = true;
        }

        if (hasError) return;

        if (!recordId) {
            console.error("Record ID not set yet!");
            return;
        }

        setIsSaving(true);

        window.ZOHO.CRM.API.updateRecord({
            Entity: "Invoices",
            APIData: {
                id: recordId,
                Primary_Contact_Email: primaryEmail,
                Primary_Contact_Phone: primaryPhone,
                Agent_Read_Recap_of_Summary: agentReadRecap
            },
            Trigger: ["workflow"]
        }).then((response) => {
            console.log("Update Response:", response);
            setShowSuccess(true);
            setTimeout(() => {
                setShowSuccess(false);
                onClose();
            }, 3000);

        }).catch((err) => {
            console.error("Update Error:", err);
        }).finally(() => {
            setIsSaving(false);
        });
    };



    return (
        <Modal
            open={open}
            disableEscapeKeyDown
            onClose={(event, reason) => {
                if (reason === "backdropClick") return;
                onClose();
            }}
        >
            <Box
                sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: "100%",
                    maxWidth: "1500px",
                    height: "90vh",
                    bgcolor: "white",
                    borderRadius: 3,
                    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                }}
            >

                <Box sx={{ display: "flex", flex: 1, gap: 3, overflow: "hidden", p: 3 }}>
                    {/* LEFT SIDE - Summary & Form */}
                    <Box
                        sx={{
                            width: "42%",
                            height: "100%",
                            overflowY: "auto",
                            pr: 2,
                            "&::-webkit-scrollbar": {
                                width: "8px",
                            },
                            "&::-webkit-scrollbar-track": {
                                background: "#f1f1f1",
                                borderRadius: "4px",
                            },
                            "&::-webkit-scrollbar-thumb": {
                                background: "#c1c1c1",
                                borderRadius: "4px",
                                "&:hover": {
                                    background: "#a8a8a8",
                                },
                            },
                        }}
                    >
                        <Typography
                            variant="h5"
                            fontWeight={600}
                            sx={{
                                mb: 3,
                                color: "#1a1a1a",
                                letterSpacing: "-0.02em"
                            }}
                        >
                            Summary & Important Notices
                        </Typography>

                        <Divider sx={{ mb: 3 }} />

                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                mb: 3,
                                bgcolor: "#ffffff",
                                border: "1px solid #e0e0e0",
                                borderRadius: 2,
                            }}
                        >

                            <Box
                                sx={{
                                    fontSize: "15px",
                                    lineHeight: 1.8,
                                    color: "#2c2c2c",
                                    "& p": { mb: 2 },
                                    "& strong": { color: "#1a1a1a" }
                                }}
                                dangerouslySetInnerHTML={{ __html: summary }}
                            />
                        </Paper>

                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                mb: 3,
                                bgcolor: "#ffffff",
                                border: "1px solid #e0e0e0",
                                borderRadius: 2,
                            }}
                        >

                            <Box
                                sx={{
                                    fontSize: "15px",
                                    lineHeight: 1.8,
                                    color: "#2c2c2c",
                                    "& p": { mb: 2 },
                                    "& strong": { color: "#f57c00" }
                                }}
                                dangerouslySetInnerHTML={{ __html: importantNoticeText }}
                            />
                        </Paper>

                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                border: "1px solid #e0e0e0",
                                borderRadius: 2,
                                bgcolor: "white"
                            }}
                        >
                            <Typography
                                variant="h6"
                                fontWeight={600}
                                sx={{ mb: 3, color: "#1a1a1a" }}
                            >
                                Contact Information
                            </Typography>

                            <Grid container spacing={2} sx={{ mb: 3 }}>
                                <Grid size={12}>
                                    <Typography
                                        variant="body2"
                                        fontWeight={500}
                                        sx={{ mb: 1, color: "#616161" }}
                                    >
                                        Agent Read Recap of Summary *
                                    </Typography>
                                    <TextField
                                        select
                                        fullWidth
                                        size="small"
                                        value={agentReadRecap}
                                        error={!!agentError}
                                        onChange={(e) => setAgentReadRecap(e.target.value)}
                                        sx={{
                                            "& .MuiOutlinedInput-root": {
                                                borderRadius: 1.5,
                                            }
                                        }}
                                    >
                                        <MenuItem value="-None-">-None-</MenuItem>
                                        <MenuItem value="Yes">Yes</MenuItem>
                                        <MenuItem value="No">No</MenuItem>
                                    </TextField>
                                    {agentError && (
                                        <Typography
                                            color="error"
                                            fontSize="12px"
                                            sx={{ mt: 0.5, ml: 0.5 }}
                                        >
                                            {agentError}
                                        </Typography>
                                    )}
                                </Grid>

                                <Grid size={12}>
                                    <Typography
                                        variant="body2"
                                        fontWeight={500}
                                        sx={{ mb: 1, color: "#616161" }}
                                    >
                                        Primary Contact Email *
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        value={primaryEmail}
                                        onChange={(e) => setPrimaryEmail(e.target.value)}
                                        error={!!emailError}
                                        placeholder="example@email.com"
                                        sx={{
                                            "& .MuiOutlinedInput-root": {
                                                borderRadius: 1.5,
                                            }
                                        }}
                                    />
                                    {emailError && (
                                        <Typography
                                            color="error"
                                            fontSize="12px"
                                            sx={{ mt: 0.5, ml: 0.5 }}
                                        >
                                            {emailError}
                                        </Typography>
                                    )}
                                </Grid>

                                <Grid size={12}>
                                    <Typography
                                        variant="body2"
                                        fontWeight={500}
                                        sx={{ mb: 1, color: "#616161" }}
                                    >
                                        Primary Contact Phone *
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        value={primaryPhone}
                                        onChange={(e) => setPrimaryPhone(e.target.value)}
                                        error={!!phoneError}
                                        placeholder="+92-12345"
                                        sx={{
                                            "& .MuiOutlinedInput-root": {
                                                borderRadius: 1.5,
                                            }
                                        }}
                                    />
                                    {phoneError && (
                                        <Typography
                                            color="error"
                                            fontSize="12px"
                                            sx={{ mt: 0.5, ml: 0.5 }}
                                        >
                                            {phoneError}
                                        </Typography>
                                    )}
                                </Grid>
                            </Grid>

                            <Alert
                                severity="info"
                                sx={{
                                    borderRadius: 1.5,
                                    "& .MuiAlert-message": {
                                        fontSize: "14px"
                                    }
                                }}
                            >
                                <Typography variant="body2" fontWeight={600} sx={{ mb: 0.5 }}>
                                    Important Notice Only When Necessary:
                                </Typography>
                                <Typography variant="body2">
                                    Action Required: If customer disagrees with the terms, check the box to receive the addendum via email. Fill it out and submit it to ensure auto-pickup. Without the completed form, service will remain.
                                </Typography>
                            </Alert>
                            <Grid
                                container
                                alignItems="center"
                                sx={{ mt: 2 }}
                            >
                                <Typography variant="body2" fontWeight={500} sx={{ color: "#616161" }}>
                                    Customer Requested Auto Pickup Email
                                </Typography>
                                <Checkbox
                                    checked={autoPickup}
                                    onChange={(e) => setautoPickup(e.target.checked)}
                                    size="small"
                                />
                            </Grid>


                        </Paper>
                    </Box>

                    {/* RIGHT SIDE - Invoice Preview */}
                    <Box
                        sx={{
                            flex: 1,
                            overflow: "hidden",
                            border: "1px solid #e0e0e0",
                            borderRadius: 2,
                            bgcolor: "#fafafa"
                        }}
                    >
                        {previewURL ? (
                            <iframe
                                src={previewURL}
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    border: "none",
                                    borderRadius: "8px"
                                }}
                                title="Invoice Preview"
                            />
                        ) : (
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    height: "100%",
                                    color: "#9e9e9e"
                                }}
                            >
                                <Typography variant="h6">No Preview Available</Typography>
                            </Box>
                        )}
                    </Box>
                </Box>

                {/* Footer Actions */}
                <Box
                    sx={{
                        display: "flex",
                        gap: 2,
                        p: 3,
                        bgcolor: "#fafafa",
                        borderTop: "1px solid #e0e0e0",
                        justifyContent: "flex-end",
                    }}
                >
                    <Button
                        variant="outlined"
                        color="primary"
                        onClick={onClose}
                        sx={{
                            borderRadius: 1.5,
                            textTransform: "none",
                            px: 3,
                            fontWeight: 500
                        }}
                    >
                        Back
                    </Button>

                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleSave}
                        disabled={isSaving}
                        sx={{
                            borderRadius: 1.5,
                            textTransform: "none",
                            px: 3,
                            fontWeight: 500,
                            boxShadow: "0 2px 8px rgba(25, 118, 210, 0.25)",
                            "&:hover": {
                                boxShadow: "0 4px 12px rgba(25, 118, 210, 0.35)",
                            }
                        }}
                    >
                        {isSaving ? "Saving..." : "Save"}
                    </Button>

                </Box>
                <Snackbar
                    open={showSuccess}
                    onClose={() => setShowSuccess(false)}
                    anchorOrigin={{ vertical: "top", horizontal: "center" }}
                >
                    <Alert
                        onClose={() => setShowSuccess(false)}
                        severity="success"
                        sx={{ width: "100%" }}
                    >
                        Record saved successfully!
                    </Alert>
                </Snackbar>
            </Box>


        </Modal>

    );
}