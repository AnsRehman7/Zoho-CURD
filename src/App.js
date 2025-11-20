import React, { useState, useEffect } from "react";
import {
  Box,
  Grid2 as Grid,
  Button,
  Typography,
  CircularProgress,
  Paper,
  Snackbar,
  Alert,
  Divider,
} from "@mui/material";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const fullEditorModules = {
  toolbar: {
    container: [
      ["bold", "italic", "underline", "strike"],
      [{ color: [] }, { background: [] }],
      [{ script: "sub" }, { script: "super" }],
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ indent: "-1" }, { indent: "+1" }],
      [{ align: [] }],
      ["blockquote", "code-block"],
      ["link", "image"],
      ["clean"],
      ["html"],
    ],
    handlers: {
      html: function () {
        this.quill.root.parentNode.dispatchEvent(
          new CustomEvent("toggle-html", { bubbles: true })
        );
      }
    }
  }
};


export default function App() {
  let creatorIDGlobal = "";
  const [taskType, setTaskType] = useState("");
  const [summary, setSummary] = useState("");
  const [importantNotice, setImportantNotice] = useState("");
  const [previewURL, setPreviewURL] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [htmlMode, setHtmlMode] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });




  const getCreatorDev = async () => {
    const invoiceID = window?.entity_id;
    if (!invoiceID || !window?.ZOHO?.CRM?.API?.getRecord) return;
    try {
      const response = await window.ZOHO.CRM.API.getRecord({
        Entity: "Invoices",
        RecordID: invoiceID,
      });
      const record = response?.data?.[0] || {};
      const creatorIDFromCRM = record.Creator_ID_Dev || "";
      console.log("Fetched Creator ID from CRM:", creatorIDFromCRM);
      creatorIDGlobal = creatorIDFromCRM;
    } catch (err) {
      console.error(err);
    }
  };

  const DynamicInvoiceforsignature = async () => {
    try {
      const getInvoiceID = () => {
        const raw = window?.entity_id;
        return Array.isArray(raw) ? raw[0] : raw;
      };
      const invoice_ID = getInvoiceID();
      console.log("Invoice ID for Dynamic Invoice function:", invoice_ID);

      const func_name = "dynamiccraeterecincreator1";
      const req_data = {
        arguments: JSON.stringify({
          Invoice_id: invoice_ID,
        }),
      };

      await window.ZOHO.CRM.FUNCTIONS.execute(func_name, req_data);
      console.log("Dynamic Invoice executed successfully.");

      await getCreatorDev();
    } catch (error) {
      console.error("Dynamic Invoice error:", error);
    }
  };

  const dynamicadding = async () => {
    if (!creatorIDGlobal) {
      await DynamicInvoiceforsignature();
    }
  };

  useEffect(() => {
    const initData = async () => {
      const invoiceID = window?.entity_id;
      if (!invoiceID || !window?.ZOHO?.CRM?.API?.getRecord) return;

      setLoading(true);
      try {
        const response = await window.ZOHO.CRM.API.getRecord({
          Entity: "Invoices",
          RecordID: invoiceID,
        });
        const record = response?.data?.[0] || {};
        const taskTypeFromCRM = record.Task_Type || "";
        setTaskType(taskTypeFromCRM);
        await fetchRecords(taskTypeFromCRM, record);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, []);

  useEffect(() => {
    const container = document.querySelector(".ql-toolbar");
    if (!container) return;

    const toggle = () => setHtmlMode(prev => !prev);

    container.addEventListener("toggle-html", toggle);
    return () => container.removeEventListener("toggle-html", toggle);
  }, []);


  const cleanHTML = (html) => {
    return html
      .replace(/<p><\/p>/g, "")
      .replace(/<p>\s*<\/p>/g, "")
      .replace(/(<\/p>)\s*(<p>)/g, "$1$2")
      .replace(/<br\s*\/?>/g, "")
      .trim();
  };

  const fetchRecords = async (task, invoiceData = {}) => {
    setLoading(true);
    try {
      let record = {};
      if (window?.ZOHO?.CRM?.FUNCTIONS?.execute) {
        const func_name = "gettermsbysummaryofwork";
        const req_data = { arguments: JSON.stringify({ taskType: task }) };
        const response = await window.ZOHO.CRM.FUNCTIONS.execute(
          func_name,
          req_data
        );
        const outputJSON = JSON.parse(response?.details?.output || "{}");
        record = outputJSON?.data?.[0] || {};
      } else {
        record = {
          Summary_Of_Work: `<p>Example summary for ${task}</p>`,
          Important_Notice: `<p>Example notice for ${task}</p>`,
        };
      }

      const regex = /\$\{([^}]+)\}/g;
      let parsedSummary = record?.Summary_Of_Work || "";
      parsedSummary = parsedSummary.replace(regex, (_, field) => invoiceData[field] || "");

      setSummary(parsedSummary);
      // setImportantNotice(record?.Important_Notice || "");
      setImportantNotice(cleanHTML(record?.Important_Notice || ""));

    } catch (err) {
      setSummary("");
      setImportantNotice("");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAndPreview = async () => {
    if (!taskType) return;

    setLoading(true);
    try {
      const invoice_ID = window.entity_id;

      if (window?.ZOHO?.CRM?.FUNCTIONS?.execute && invoice_ID) {
        const func_name = "summaryofwork";
        const req_data = {
          arguments: JSON.stringify({
            taskType,
            summary,
            importantNotice,
            invoice_ID,
          }),
        };

        const response = await window.ZOHO.CRM.FUNCTIONS.execute(
          func_name,
          req_data
        );

        const ok =
          response?.code === "success" ||
          response?.code === 3000 ||
          response?.details?.status === "success";

        if (ok) {
          setSnackbar({ open: true, message: "Saved successfully!", severity: "success" });

          if (creatorIDGlobal) {
            const timestamp = Date.now();
            const url = `https://creatorapp.zohopublic.com/primedumpsterinc/internal-action/form-embed/Copy_of_Invoice_for_Signature/vX3jOTebmtZyOMX7R5frXxAa4zswgjxQO6z79XBTv41qYt9bKeanRkM5NKeX83WndSBUOHM86WJxe7R68F0s9u8nYGDXMQQRDKhH?recLinkID=${creatorIDGlobal}&viewLinkName=Copy_of_Invoice_for_Signature_Report&_ts=${timestamp}`;
            setPreviewURL(url);
            setShowPreview(true);
          }
        } else {
          setSnackbar({ open: true, message: "Save failed!", severity: "error" });
        }
      } else {
        await new Promise((r) => setTimeout(r, 900));
        setSnackbar({
          open: true,
          message: "Saved (simulated) successfully!",
          severity: "success",
        });
      }
    } catch (err) {
      console.error(err);
      setSnackbar({
        open: true,
        message: "Error saving records!",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleboth = async () => {
    try {
      await dynamicadding();
      await handleSaveAndPreview();
    } catch (err) {
      console.error("Error in handleboth:", err);
    }
  };

  return (

    <Box
      sx={{
        height: "80vh",
        bgcolor: "#F5F7FA",
        borderRadius: 3,
        overflow: "hidden",
        margin: 9,
      }}
    >
      <Grid container spacing={2} sx={{ height: "100%" }}>

        {/* LEFT SECTION */}
        <Grid
          size={6}
          sx={{
            height: "100%",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Paper
            sx={{
              flex: 1,
              p: 2,
              borderRadius: 3,
              boxShadow: "0 6px 20px rgba(194, 27, 27, 0.07)",
              background: "#fff",
              display: "flex",
              flexDirection: "column",
              gap: 3,
              overflow: "auto",
            }}>


            <Paper
              sx={{
                flex: 1,
                borderRadius: 3,
                boxShadow: "none",
                background: "#fff",
                display: "flex",
                flexDirection: "column",
                gap: 3,
                overflow: "auto",
              }}
            >

              <Box>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                  Task Type
                </Typography>

                <Divider sx={{ mb: 2 }} />

                <Paper
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    mt: 1,
                    borderRadius: 2,
                    bgcolor: "#F3F6FB",

                  }}
                >
                  <Typography fontSize={15} fontWeight={500}>
                    {taskType || "Loading..."}
                  </Typography>
                </Paper>
              </Box>

              {/* Editable Sections */}
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, }}>
                {/* SUMMARY EDITOR */}
                <Box sx={{ flex: 1, position: "relative" }}>
                  <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
                    Summary of Work
                  </Typography>
                  <Paper
                    sx={{
                      p: 1.5,
                      height: "260px",
                      overflow: "hidden",
                      border: "none",
                    }}
                  >
                    {htmlMode ? (
                      <textarea
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        style={{
                          width: "100%",
                          height: "200px",
                          padding: "10px",
                          fontFamily: "monospace",
                          border: "1px solid #ddd",
                          borderRadius: 8
                        }}
                      />
                    ) : (
                      <ReactQuill
                        theme="snow"
                        value={summary}
                        onChange={setSummary}
                        readOnly={loading}
                        placeholder={loading ? "Loading..." : "Write summary..."}
                        style={{ height: "200px" }}
                        modules={fullEditorModules}
                      />
                    )}

                  </Paper>

                  {loading && (
                    <Box
                      sx={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        zIndex: 10,
                        borderRadius: 2,
                      }}
                    >
                      <CircularProgress />
                    </Box>
                  )}
                </Box>

                {/* IMPORTANT NOTICE EDITOR */}
                <Box sx={{ flex: 1, position: "relative" }}>
                  <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
                    Important Notice
                  </Typography>
                  <Paper
                    sx={{
                      p: 1.5,
                      height: "260px",
                      overflow: "hidden",
                      border: "none",
                    }}
                  >
                    <ReactQuill
                      theme="snow"
                      value={importantNotice}
                      onChange={setImportantNotice}
                      readOnly={loading}
                      placeholder={loading ? "Loading..." : "Write notice..."}
                      style={{ height: "200px", border: "none" }}
                      modules={fullEditorModules}
                    />
                  </Paper>

                  {loading && (
                    <Box
                      sx={{
                        position: "absolute",
                        inset: 0,
                        bgcolor: "rgba(255,255,255,0.7)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        zIndex: 10,
                        borderRadius: 2,
                      }}
                    >
                      <CircularProgress />
                    </Box>
                  )}
                </Box>
              </Box>
            </Paper>
            {/* SAVE BUTTON */}
            {/* <Box sx={{ display: "flex", justifyContent: "flex-end" }}> */}
            <Button

              variant="contained"
              size="large"
              onClick={handleboth}
              disabled={loading || !taskType}
              sx={{
                px: 4,
                py: 1.2,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                bgcolor: "#1a5f3d",
                alignSelf: "flex-end",
              }}
            >
              {loading ? (
                <>
                  <CircularProgress size={18} sx={{ mr: 1 }} /> Saving...
                </>
              ) : (
                "Save & Preview"
              )}
            </Button>
          </Paper>
          {/* </Box> */}
        </Grid>

        {/* RIGHT SECTION — PREVIEW */}
        <Grid size={6} sx={{ height: "100%", display: "flex" }}>
          <Paper
            sx={{
              flex: 1,
              p: 2,                         
              borderRadius: 3,
              border: "1px solid #e0e0e0",
              boxShadow: "0 6px 20px rgba(235, 232, 241, 0.06)",
              backgroundColor: "#fff",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              boxSizing: "border-box"
            }}
          >
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
              Invoice Preview
            </Typography>

            <Divider sx={{ mb: 2 }} />

            <Box
              sx={{
                flex: 1,
                overflow: "hidden",     
                borderRadius: 2,
                bgcolor: "#F7F9FC",
                position: "relative",
                p: 1
              }}
            >
              {showPreview && previewURL ? (
                <iframe
                  src={previewURL}
                  style={{
                    width: "100%",
                    height: "100%",       
                    border: "none",
                    borderRadius: 8,
                  }}
                  title="Invoice Preview"
                />
              ) : (
                <Box
                  sx={{
                    height: "100%",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    color: "#888",
                    fontStyle: "italic",
                  }}
                >
                  Save to generate preview
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>


        {/* SNACKBAR */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={3500}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
        >
          <Alert severity={snackbar.severity} sx={{ width: "100%" }}>
            {snackbar.message}
          </Alert>
        </Snackbar>

      </Grid>
    </Box >
  );
}
