import React, { useState } from "react";
import {
    Box, TextField, Button, Typography, Card, CardContent, FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    OutlinedInput,
} from "@mui/material";

import { useEffect } from "react";

function App() {
    const [formData, setFormData] = useState({
        Name: "",
        Email: "",
        Description: "",
        SubForm: [],
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = () => {
        try {
            const recordData = {
                id: window.entity_id,
                Name: formData.Name,
                Email: formData.Email,
                Description: formData.Description,
                subFrom: formData.SubForm,
            };
            console.log("Submitting record data:", recordData);
            console.log("record id is", window.entity_id);


            // var config = {
            //     Entity: "Ans",
            //     APIData: recordData,
            //     Trigger: ["workflow"]
            // }
            // window.ZOHO.CRM.API.updateRecord(config)
            //     .then(function (data) {
            //         console.log(data)
            //     })

            var func_name = "anstest";
            var req_data = {
                "arguments": JSON.stringify({
                    "recordData": recordData
                })
            };
            window.ZOHO.CRM.FUNCTIONS.execute(func_name, req_data)
                .then(function (data) {
                    console.log(data)
                })


            alert("Record added sucessfully successfully!");
        } catch (error) {
            console.error("Error:", error);
        }
    };

    // useEffect(() => {
    //     window.ZOHO.CRM.API.getRecord({
    //         Entity: "Ans",
    //         approved: "both",
    //         RecordID: window.entity_id
    //     })
    //         .then(function (data) {
    //             console.log(data);
    //             if (data && data.data && data.data[0]) {
    //                 const record = data.data[0];
    //                 setFormData({
    //                     Name: record.Name || "",
    //                     Email: record.Email || "",
    //                     Description: record.Description || "",
    //                 });
    //             }
    //         })
    //         .catch(function (err) {
    //             console.log("ZOHO API error: ", err);
    //         });

    //     console.log("page load called appppppppppp", window.entity_id);
    // }, []);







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
                        name="Name"
                        value={formData.Name}
                        onChange={handleChange}
                        sx={{ mb: 2 }}
                        required
                    />

                    <TextField
                        fullWidth
                        label="Email"
                        name="Email"
                        type="email"
                        value={formData.Email}
                        onChange={handleChange}
                        sx={{ mb: 2 }}
                        required
                    />

                    <TextField
                        fullWidth
                        label="Description"
                        name="Description"
                        multiline
                        rows={3}
                        value={formData.Description}
                        onChange={handleChange}
                        sx={{ mb: 2 }}
                        required
                    />

                    <Card sx={{ maxWidth: 400, width: "100%" }}>
                        <CardContent>
                            <Typography variant="h5" sx={{ mb: 2, textAlign: "center" }}>
                                Sub Form
                            </Typography>

                            <TextField
                                fullWidth
                                label="Created_By"
                                name="created_by"
                                value={formData.Name}
                                onChange={handleChange}
                                sx={{ mb: 2 }}
                                required
                            />

                            <TextField
                                fullWidth
                                label="Name"
                                name="name1"
                                value={formData.Name}
                                onChange={handleChange}
                                sx={{ mb: 2 }}
                                required
                            />
                        </CardContent>

                    </Card>



                    {/* <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel>SubForm</InputLabel>
                        <Select
                            multiple
                            name="SubForm"
                            value={formData.SubForm}
                            onChange={(event) => {
                                const {
                                    target: { value },
                                } = event;
                                setFormData({
                                    ...formData,
                                    SubForm:  value,
                                });
                            }}
                            input={<OutlinedInput label="SubForm" />}
                            renderValue={(selected) => selected.join(", ")} 
                        >
                            <MenuItem value="Value1">Value1</MenuItem>
                            <MenuItem value="Value2">Value2</MenuItem>
                            <MenuItem value="Value3">Value3</MenuItem>
                        </Select>
                    </FormControl> */}





                    <Button onClick={handleSubmit} variant="contained" color="primary" fullWidth type="submit">
                        Submit
                    </Button>
                </CardContent>
            </Card>
        </Box>
    );
}

export default App;
