import React, { useEffect, useState } from 'react';
import { Button, Grid, Typography, Box, Divider, Stack, IconButton } from '@mui/material';
import CancelIcon from '@mui/icons-material/Cancel';

interface FileUploadFormProps {
    title: string;
    buttonLabelSelect: string;
    buttonLabelChange: string;
    filesCount: number;
    files: (File | null)[];
    setFiles: React.Dispatch<React.SetStateAction<(File | null)[]>>;
    
}
const FileUploadForm: React.FC<FileUploadFormProps> = ({title, buttonLabelSelect, buttonLabelChange, filesCount, files, setFiles }) => {
    const [filesLocal, setFilesLocal] = useState<(File | null)[]>([]);

    useEffect(() => {
        setFilesLocal(new Array(filesCount).fill(null));
    }, []);

    const handleFileChange = (
        index: number,
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const newFiles = [...filesLocal];
        newFiles[index] = event.target.files && event.target.files[0] ? event.target.files[0] : null;
        setFilesLocal(newFiles);
        setFiles(newFiles.filter(file => file !== null)); 
    };

   
   const handleRemoveFile = (index: number) => {
        const newFiles = [...filesLocal];
        newFiles[index] = null;
        setFilesLocal(newFiles);
        setFiles(newFiles.filter((file) => file !== null));
    };

    return (
        <Box>
            <Divider sx={{ mb: 2 }} />
                <Typography className={'text'} style={{ paddingBottom: '16px'}}>{title}</Typography>
            <Grid container spacing={2}>
                {filesLocal.map((file, index) => (
                    <Grid item xs={12} key={index}>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <input
                                type="file"
                                id={`file-input-${index}`}
                                
                                data-testid={`file-input-${index}`}
                                style={{ display: 'none' }}
                                onChange={(e) => handleFileChange(index, e)}
                            />
                            <label htmlFor={`file-input-${index}`}>
                                <Button variant="outlined" component="span"
                                data-testid={`button-select-${index}`} className={'text-highlight'}>
                                    {file ? buttonLabelChange : buttonLabelSelect}
                                </Button>
                            </label>
                            {file && (
                                <>
                                    <Typography noWrap style={{ maxWidth: 'calc(100% - 250px)' }} className={'text'}>
                                        {file.name}
                                    </Typography>
                                    <IconButton
                                        data-testid={`iconButton-remove-${index}`}
                                        onClick={() => handleRemoveFile(index)}
                                    >
                                        <CancelIcon  />
                                    </IconButton>
                                </>
                            )}
                        </Stack>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
    };

export default FileUploadForm;