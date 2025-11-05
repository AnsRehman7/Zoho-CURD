import React, { useState, useEffect } from "react";
import {
    Box, TextField, Button, Typography, Card, CardContent, MenuItem
} from "@mui/material";


function App() {
    const [formData, setFormData] = useState({
        Last_Name: "",
        Company: "",
        Lead_Status: "",
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = () => {
        try {
            // const recordData = {
            //     id: window.entity_id,
            //     Last_Name: formData.Last_Name,
            //     Company: formData.Company,
            //     Lead_Status: formData.Lead_Status,
            // };
            // console.log("Submitting record data:", recordData);
            console.log("record id is", window.entity_id);

            // var config_ = {
            //     Entity: "Leads",
            //     APIData: recordData,
            //     Trigger: ["workflow"]
            // }
            // window.ZOHO.CRM.API.updateRecord(config_)
            //     .then(function (data) {
            //         console.log(data)
            //     })

              const BlueprintData = {  
                "blueprint": [
                {
                    "transition_id": "5742873000014662212",
                    "data": {
                    "Notes": "Lead moved to Won"
                    }
                }
                ]
                };
                console.log("BlueprintData:", BlueprintData);
                var config_bp =
                {
                Entity:"Leads",
                RecordID:window.entity_id,
                BlueprintData:BlueprintData
                }
                console.log("config_bp:", config_bp); 
                window.ZOHO.CRM.API.updateBluePrint(config_bp).then(function(data){
                console.log("updateBluePrint: ",data);
                });
                } catch (error) {
                    console.error("Error updating record:", error);
                }
    };

    useEffect(() => {
        window.ZOHO.CRM.API.getRecord({
            Entity: "Leads",
            approved: "both",
            RecordID: window.entity_id
        })
            .then(function (data) {
                console.log(data);
                if (data && data.data && data.data[0]) {
                    const record = data.data[0];
                    setFormData({
                        Last_Name: record.Last_Name || "",
                        Company: record.Company || "",
                        Lead_Status: record.Lead_Status || "",
                    });
                }
            })
            .catch(function (err) {
                console.log("ZOHO API error: ", err);
            });

        console.log("The ID of Lead is: ", window.entity_id);
    }, []);


    return (
        <Box
            sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100vh",
                backgroundColor: "#f4f6f8",
            }}
        >
            <Card sx={{ maxWidth: 400, width: "90%", boxShadow: 3 }}>
                <CardContent>
                    <Typography variant="h5" sx={{ mb: 2, textAlign: "center" }}>
                        Contact Form
                    </Typography>

                    <TextField
                        fullWidth
                        label="Name"
                        name="Last_Name"
                        value={formData.Last_Name}
                        onChange={handleChange}
                        sx={{ mb: 2 }}
                        required
                    />

                    <TextField
                        fullWidth
                        label="Company"
                        name="Company"
                        value={formData.Company}
                        onChange={handleChange}
                        sx={{ mb: 2 }}
                        required
                    />

                    <TextField
                        select
                        fullWidth
                        label="Lead Status"
                        name="Lead_Status"
                        value={formData.Lead_Status}
                        onChange={handleChange}
                        sx={{ mb: 2 }}
                        required
                    >

                        <MenuItem value="Answer">Answer</MenuItem>
                        <MenuItem value="Not Answer">Not Answer</MenuItem>
                    </TextField>

                    <Button onClick={handleSubmit} variant="contained" color="primary" fullWidth type="submit">
                        Submit
                    </Button>
                </CardContent>
            </Card>
        </Box>
    );
}

export default App;
