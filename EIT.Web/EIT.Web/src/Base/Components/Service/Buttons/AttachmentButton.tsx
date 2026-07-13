import { Button, IconButton, Tooltip } from '@mui/material';
import React, { useRef } from 'react';
import UploadFileIcon from '@mui/icons-material/UploadFile';

interface OwnProps {
    tooltip?: string;
    multiple?: boolean;
    accept?: string;
    onSelect?: (files: File[]) => void;
    variant?: 'text' | 'outlined' | 'contained';
    size?: 'small' | 'medium' | 'large';
    disabled?: boolean;
    id?: string;
}

type Props = OwnProps;

const AttachmentButton = (porps: Props) => {
    const inputRef = useRef(null);

    const openFileDialog = () => inputRef.current?.click();

    const handleChange = (e) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            porps.onSelect && porps.onSelect(files);
        }
        e.target.value = '';
    };

    return (
        <>
            <input
                id={porps.id}
                type="file"
                hidden
                ref={inputRef}
                accept={porps.accept}
                multiple={porps.multiple || false}
                onChange={handleChange}
            />
            {
                <Tooltip title={porps.tooltip}>
                        <IconButton data-testid={porps.id} aria-label={porps.tooltip} onClick={openFileDialog} disabled={porps.disabled} size={porps.size} style={{color: porps.disabled ? '#bdbdbd' :'#015b94'}}>
                            <UploadFileIcon />
                        </IconButton>
                </Tooltip>
            }
        </>
    );
};

export default AttachmentButton;