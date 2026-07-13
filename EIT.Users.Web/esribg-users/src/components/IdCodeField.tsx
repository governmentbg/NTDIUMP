import { TextField, IconButton, InputAdornment, CircularProgress } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useState } from "react";

export interface OrganizationDto {
    id: string;
    idCode: string;
    name: string;
    email: string;
    competencies: string;
    organizationStatus: string;
    organizationStatusDesc: string;
    organizationLevel: string;
    organizationLevelDesc: string;
    organizationType: string;
    organizationTypeDesc: string;
    site: string;
    municipalities: string[];
    dataClasses: string[];
}

interface Props {
    value: string;
    error?: string | null;
    onChange: (val: string) => void;
    onCheck: (eik: string) => Promise<OrganizationDto | null>;
    onDataLoaded: (data: OrganizationDto) => void;
}

export default function IdCodeField({
    value,
    error,
    onChange,
    onCheck,
    onDataLoaded
}: Props) {

    const [loading, setLoading] = useState(false);

    const handleCheck = async () => {
        const eik = value.trim();

        if (!eik) return;

        setLoading(true);
        try {
            const result = await onCheck(eik);

            if (result) {
                onDataLoaded(result); // ← попълваме всички полета
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <TextField
            fullWidth
            size="small"
            margin="normal"
            label="ЕИК / Булстат"
            value={value}
            error={!!error}
            helperText={error}
            onChange={(e) => onChange(e.target.value)}
            InputProps={{
                endAdornment: (
                    <InputAdornment position="end">
                        <IconButton onClick={handleCheck} disabled={loading}>
                            {loading ? <CircularProgress size={20} /> : <SearchIcon />}
                        </IconButton>
                    </InputAdornment>
                )
            }}
        />
    );
}
