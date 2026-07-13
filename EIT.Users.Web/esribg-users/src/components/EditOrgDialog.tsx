import { useEffect, useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    IconButton,
    Typography,
    CircularProgress,
    Snackbar,
    Alert,
    useTheme,
    InputAdornment,
    Chip
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import SearchIcon from "@mui/icons-material/Search";
import Select from "react-select";
import { OrgRecord } from "../types/organizations";
import makeAnimated from "react-select/animated";
import IdCodeField, { OrganizationDto } from "./IdCodeField";
import { CompanyData } from "../types/IdCodeFieldTypes";
import { fetchAuth } from "../utils/fetchAuthGlobal";
import DynamicOrgSelect from "./DynamicOrgSelect";
import { Checkbox, FormControlLabel } from "@mui/material";
import { Tooltip, Box } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { MunicipalityOption } from "../pages/nap/NAPOrganizations/NAPOrganizations";
import LevelMunicipalitySelector from "./LevelMunicipalitySelector";

export type SelectOpt = {
    value: string;
    label: string;
};

type EIKCheckResult = {
    existsInMtc: boolean;
    existsInEit: boolean;
    existsInNap: boolean;
    id?: string;
    mtcId?: string;
    idCode?: string;
    name?: string;
    email?: string;
    site?: string;
    phone?: string;
    address?: string;
    competencies?: string;
    organizationStatus?: string;
    organizationLevel?: string;
    organizationType?: string;
    is_datex_listed: boolean;
    supports_datex_realtime: boolean;
    is_gtfs_listed: boolean;
    supports_gtfs_realtime: boolean;
    municipalities: string[];
    dataClasses: string[];
};

type Props = {
    open: boolean;
    onClose: () => void;
    onSave: (data: OrgRecord) => Promise<boolean>;
    initialData?: OrgRecord | null;
    levelsOptions: SelectOpt[];
    typesOptions: SelectOpt[];
    statusesOptions: SelectOpt[];
    municipalitiesData: MunicipalityOption[];
    dataClassesOptions: SelectOpt[];
};

const SectionTitle = ({ title, tooltip }: any) => (
    <Box sx={{ display: "flex", alignItems: "center", mt: 3, mb: 1 }}>
        <Typography>
            <strong>{title}</strong>
        </Typography>

        <Tooltip
            title={tooltip}
            arrow
            placement="right"
        >
            <IconButton
                size="small"
                sx={{
                    ml: 0.5,
                    color: "text.secondary",
                    "&:hover": {
                        color: "primary.main",
                        backgroundColor: "transparent",
                    },
                }}
            >
                <InfoOutlinedIcon fontSize="small" />
            </IconButton>
        </Tooltip>
    </Box>
);

export default function EditOrgDialog({
    open,
    onClose,
    onSave,
    initialData,
    levelsOptions,
    typesOptions,
    statusesOptions,
    municipalitiesData,
    dataClassesOptions
}: Props) {
    const theme = useTheme();
    const customStyles = {
        control: (base: any, state: any) => ({
            ...base,
            backgroundColor: theme.palette.background.paper,
            borderColor: state.isFocused
                ? theme.palette.primary.main
                : theme.palette.divider,
            boxShadow: state.isFocused
                ? `0 0 0 2px ${theme.palette.primary.main}33`
                : "none",
            "&:hover": {
                borderColor: theme.palette.primary.main,
            },
            color: theme.palette.text.primary,
        }),
        menu: (base: any) => ({
            ...base,
            backgroundColor: theme.palette.background.paper,
            zIndex: 9999,
        }),
        menuPortal: (base: any) => ({
            ...base,
            zIndex: 9999,
        }),
        option: (base: any, state: any) => ({
            ...base,
            backgroundColor: state.isSelected
                ? theme.palette.primary.main
                : state.isFocused
                    ? theme.palette.action.hover
                    : "transparent",
            color: state.isSelected
                ? theme.palette.primary.contrastText
                : theme.palette.text.primary,
            "&:hover": {
                backgroundColor: theme.palette.action.hover,
            },
        }),
        multiValue: (base: any) => ({
            ...base,
            backgroundColor: theme.palette.primary.light,
            color: theme.palette.primary.contrastText,
        }),
        multiValueLabel: (base: any) => ({
            ...base,
            color: theme.palette.primary.contrastText,
        }),
        multiValueRemove: (base: any) => ({
            ...base,
            color: theme.palette.primary.contrastText,
            ':hover': {
                backgroundColor: theme.palette.primary.dark,
                color: theme.palette.primary.contrastText,
            },
        }),
        placeholder: (base: any) => ({
            ...base,
            color: theme.palette.text.disabled,
        }),
        input: (base: any) => ({
            ...base,
            color: theme.palette.text.primary,
        }),
    };
    const animatedComponents = makeAnimated();
    const [form, setForm] = useState<OrgRecord>({
        name: "",
        competencies: "",
        idCode: "",
        email: "",
        phone: "",
        address: "",
        municipalities: [],
        dataClasses: [],
        is_datex_listed: false,
        supports_datex_realtime: false,
        is_gtfs_listed: false,
        supports_gtfs_realtime: false
    });

    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    const [saving, setSaving] = useState(false);
    const [eikChecking, setEikChecking] = useState(false);
    const [eikCheckResult, setEikCheckResult] = useState<EIKCheckResult | null>(null);

    const [snackbar, setSnackbar] = useState<{ open: boolean; msg: string; type: "success" | "error" }>({
        open: false,
        msg: "",
        type: "success"
    });

    useEffect(() => {
        if (open) {
            setErrors({});
            setEikCheckResult(null);
        }

        if (initialData) {
            setForm(initialData);
        } else {
            setForm({
                name: "",
                competencies: "",
                idCode: "",
                email: "",
                municipalities: [],
                dataClasses: [],
                organizationStatus: undefined,
                organizationLevel: undefined,
                organizationType: undefined,
                phone: "",
                address: "",
                is_datex_listed: false,
                supports_datex_realtime: false,
                is_gtfs_listed: false,
                supports_gtfs_realtime: false
            });
        }
    }, [initialData, open]);

    function validateBulstat(value: string): boolean {

        if (!/^\d+$/.test(value)) return false;

        const digits = value.split("").map(Number);

        if (digits.length === 9) {
            const weights1 = [1, 2, 3, 4, 5, 6, 7, 8];
            let sum = 0;
            for (let i = 0; i < 8; i++) sum += digits[i] * weights1[i];
            let mod = sum % 11;

            if (mod < 10) return mod === digits[8];

            const weights2 = [3, 4, 5, 6, 7, 8, 9, 10];
            sum = 0;
            for (let i = 0; i < 8; i++) sum += digits[i] * weights2[i];
            mod = sum % 11;

            if (mod === 10) mod = 0;
            return mod === digits[8];
        }

        if (digits.length === 10) {
            const weights1 = [2, 4, 8, 5, 10, 9, 7, 3, 6];
            let sum = 0;
            for (let i = 0; i < 9; i++) sum += digits[i] * weights1[i];
            let mod = sum % 11;

            if (mod < 10) return mod === digits[9];

            const weights2 = [4, 9, 5, 7, 3, 6, 8, 2, 1];
            sum = 0;
            for (let i = 0; i < 9; i++) sum += digits[i] * weights2[i];
            mod = sum % 11;

            if (mod === 10) mod = 0;
            return mod === digits[9];
        }

        if (digits.length === 13) {
            const weights1 = [2, 7, 3, 5];
            let sum = 0;

            for (let i = 0; i < 4; i++) sum += digits[8 + i] * weights1[i];
            let mod = sum % 11;
            if (mod < 10) return mod === digits[12];

            const weights2 = [4, 9, 5, 7];
            sum = 0;

            for (let i = 0; i < 4; i++) sum += digits[8 + i] * weights2[i];
            mod = sum % 11;

            if (mod === 10) mod = 0;
            return mod === digits[12];
        }

        return false;
    }

    const validate = () => {
        const newErrors: any = {};

        if (!form.name.trim()) newErrors.name = "Името е задължително";
        if (!form.idCode.trim()) newErrors.idCode = "ЕИК/Булстат е задължително";
        if (!form.idCode.trim()) {
            newErrors.idCode = "ЕИК/Булстат е задължително";
        } else if (!validateBulstat(form.idCode.trim())) {
            newErrors.idCode = "Невалиден ЕИК/Булстат";
        }
        if (!form.email?.trim()) {
            newErrors.email = "Имейлът е задължителен";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            newErrors.email = "Невалиден имейл";
        }

        if (!form.organizationStatus)
            newErrors.organizationStatus = "Статусът е задължителен";

        if (!form.organizationLevel)
            newErrors.organizationLevel = "Нивото е задължително";

        if (!form.organizationType)
            newErrors.organizationType = "Типът е задължителен";

        if (!form.municipalities || form.municipalities.length === 0)
            newErrors.municipalities = "Изберете поне една община";

        if (!form.dataClasses || form.dataClasses.length === 0)
            newErrors.dataClasses = "Изберете поне един тип клас данни";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validate()) return;

        setSaving(true);
        const ok = await onSave(form);
        setSaving(false);

        if (ok) {
            setSnackbar({ open: true, msg: "Организацията е записана успешно!", type: "success" });
            onClose();
        } else {
            setSnackbar({ open: true, msg: "Грешка при запис!", type: "error" });
        }
    };

    const onCheckIdCode = async (eik: string): Promise<OrganizationDto> => {
        try {
            const response = await fetchAuth(
                window.config?.API_URL + `/bffnap/Organizations/CheckOrganizationByEIK/${eik}`,
                {
                    method: "GET",
                    headers: { "Content-Type": "application/json" }
                }
            );

            const json = await response.json();
            const result = json as OrganizationDto;

            return result;
        } catch (err) {
            setErrors((p: any) => ({ ...p, idCode: "Не е намерена организация" }));
            return {} as OrganizationDto;
        }
    };

    const onDataLoaded = (data: OrganizationDto) => {
        setForm((prev) => ({
            ...prev,
            name: data.name,
            email: data.email,
            site: data.site,
            competencies: data.competencies,
            organizationStatus: data.organizationStatus,
            organizationLevel: data.organizationLevel,
            organizationType: data.organizationType,
            dataClasses: data.dataClasses,
            municipalities: data.municipalities
        }));
    };

    const handleCheckEIK = async () => {
        const eik = form.idCode.trim();
        if (!eik) {
            setErrors((p) => ({ ...p, idCode: "Въведете ЕИК/Булстат" }));
            return;
        }

        setEikChecking(true);
        setEikCheckResult(null);
        try {
            const response = await fetchAuth(
                window.config?.API_URL + `/bffnap/Organizations/CheckByEIK/${eik}`,
                { method: "GET", headers: { "Content-Type": "application/json" } }
            );
            const result: EIKCheckResult = await response.json();
            setEikCheckResult(result);

            if (result.existsInMtc) {
                setForm((prev) => ({
                    ...prev,
                    // При existsInNap → id е NAP id-то (Edit ще се вика)
                    // При existsInMtc && !existsInNap → id е undefined (Create), но mtcId носи MTC id-то
                    // за да знае backend-ът да не прави нов MTC INSERT
                    id: result.existsInNap ? result.id : undefined,
                    mtcId: !result.existsInNap ? (result.mtcId ?? result.id) : undefined,
                    name: result.name ?? prev.name,
                    email: result.email ?? prev.email,
                    site: result.site ?? prev.site,
                    phone: result.phone ?? prev.phone,
                    address: result.address ?? prev.address,
                    competencies: result.competencies ?? prev.competencies,
                    organizationStatus: result.organizationStatus ?? prev.organizationStatus,
                    organizationLevel: result.organizationLevel ?? prev.organizationLevel,
                    organizationType: result.organizationType ?? prev.organizationType,
                    municipalities: result.municipalities?.length ? result.municipalities : prev.municipalities,
                    dataClasses: result.dataClasses?.length ? result.dataClasses : prev.dataClasses,
                    is_datex_listed: result.is_datex_listed,
                    supports_datex_realtime: result.supports_datex_realtime,
                    is_gtfs_listed: result.is_gtfs_listed,
                    supports_gtfs_realtime: result.supports_gtfs_realtime,
                }));
            }
        } catch {
            setErrors((p) => ({ ...p, idCode: "Грешка при проверка на ЕИК" }));
        } finally {
            setEikChecking(false);
        }
    };
    return (
        <>
            <Dialog
                open={open}
                onClose={onClose}
                maxWidth="lg"
                fullWidth
            >
                <DialogTitle
                    sx={{
                        backgroundColor: theme.palette.primary.main,
                        color: "white",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between"
                    }}
                >
                    <Typography variant="h6">
                        {form.id ? <>Редактиране на организация: <strong>{form.name}</strong></> : "Нова организация"}
                    </Typography>
                    <IconButton onClick={onClose} sx={{ color: "white" }}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent dividers>
                    {initialData?.id && initialData?.is_eit_listed && (
                        <Alert severity="warning" variant="outlined" sx={{ mb: 2 }}>
                            Тази организация е регистрирана и в <strong>ЕИТ</strong>. Промените в <strong>Име, Имейл, Телефон, Адрес, Сайт</strong> ще се отразят и там.
                        </Alert>
                    )}
                    <TextField
                        fullWidth
                        size="small"
                        margin="normal"
                        label="Име *"
                        value={form.name}
                        error={!!errors.name}
                        helperText={errors.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />

                    <TextField
                        fullWidth
                        size="small"
                        margin="normal"
                        label="ЕИК / Булстат *"
                        value={form.idCode}
                        error={!!errors.idCode}
                        helperText={errors.idCode}
                        onChange={(e) => {
                            setForm({ ...form, idCode: e.target.value });
                            setEikCheckResult(null);
                        }}
                        disabled={!!initialData?.id}
                        InputProps={{
                            endAdornment: !initialData?.id ? (
                                <InputAdornment position="end">
                                    <IconButton
                                        size="small"
                                        onClick={handleCheckEIK}
                                        disabled={eikChecking}
                                        title="Провери ЕИК"
                                    >
                                        {eikChecking ? <CircularProgress size={16} /> : <SearchIcon fontSize="small" />}
                                    </IconButton>
                                </InputAdornment>
                            ) : undefined
                        }}
                    />
                    {eikCheckResult && (
                        <Box sx={{ mb: 1, display: "flex", flexDirection: "column", gap: 1 }}>
                            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                                {eikCheckResult.existsInEit && (
                                    <Chip size="small" color="info" label="Намерена в ЕИТ" />
                                )}
                                {eikCheckResult.existsInNap && (
                                    <Chip size="small" color="warning" label="Намерена в НТД — ще се редактира" />
                                )}
                                {eikCheckResult.existsInMtc && !eikCheckResult.existsInNap && (
                                    <Chip size="small" color="secondary" label="Ще се добави в НТД" />
                                )}
                                {!eikCheckResult.existsInMtc && (
                                    <Chip size="small" color="success" label="Нова организация" />
                                )}
                            </Box>
                            {eikCheckResult.existsInMtc && (() => {
                                const prefilled = [
                                    eikCheckResult.name && "Име",
                                    eikCheckResult.email && "Имейл",
                                    eikCheckResult.phone && "Телефон",
                                    eikCheckResult.address && "Адрес",
                                    eikCheckResult.site && "Сайт",
                                ].filter(Boolean);
                                return prefilled.length > 0 ? (
                                    <Alert severity="info" variant="outlined" sx={{ py: 0.5 }}>
                                        Полетата <strong>{prefilled.join(", ")}</strong> са попълнени с текущите данни на организацията. Може да ги актуализирате преди запис.
                                    </Alert>
                                ) : null;
                            })()}
                        </Box>
                    )}

                    <TextField
                        fullWidth
                        size="small"
                        margin="normal"
                        label="Имейл *"
                        value={form.email}
                        error={!!errors.email}
                        helperText={errors.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                    <TextField
                        fullWidth
                        size="small"
                        margin="normal"
                        label="Телефон"
                        value={form.phone ?? ""}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                    <TextField
                        fullWidth
                        size="small"
                        margin="normal"
                        label="Адрес"
                        value={form.address ?? ""}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                    />
                    <TextField
                        fullWidth
                        size="small"
                        margin="normal"
                        label="Сайт"
                        value={form.site ?? ""}
                        onChange={(e) => setForm({ ...form, site: e.target.value })}
                    />
                    <TextField
                        fullWidth
                        size="small"
                        margin="normal"
                        label="Описание"
                        value={form.competencies}
                        onChange={(e) => setForm({ ...form, competencies: e.target.value })}
                    />

                    <Typography sx={{ mt: 2, mb: 1 }}>
                        Статус <span style={{ color: theme.palette.error.main }}>*</span>
                    </Typography>
                    <Select
                        placeholder="Изберете статус"
                        menuPortalTarget={document.body}
                        menuPosition={"fixed"}
                        styles={customStyles}
                        options={statusesOptions}
                        value={statusesOptions.filter((opt) =>
                            opt.value == form.organizationStatus
                        )}
                        onChange={(selected) =>
                            setForm({
                                ...form,
                                organizationStatus: selected?.value
                            })
                        }
                    />
                    {errors.organizationStatus && (
                        <Typography color="error" variant="caption">{errors.organizationStatus}</Typography>
                    )}
                    <LevelMunicipalitySelector
                        levelsOptions={levelsOptions}
                        municipalitiesData={municipalitiesData}
                        selectedLevel={form.organizationLevel}
                        selectedMunicipalities={form.municipalities}
                        onLevelChange={(levelId, muns) =>
                            setForm({ ...form, organizationLevel: levelId, municipalities: muns })
                        }
                        onMunicipalitiesChange={(muns) =>
                            setForm({ ...form, municipalities: muns })
                        }
                        errorLevel={errors.organizationLevel}
                        errorMunicipalities={errors.municipalities}
                    />
                    <Typography sx={{ mt: 2, mb: 1 }}>
                        Тип <span style={{ color: theme.palette.error.main }}>*</span>
                    </Typography>
                    <Select
                        placeholder="Изберете Тип"
                        menuPortalTarget={document.body}
                        menuPosition={"fixed"}
                        styles={customStyles}
                        options={typesOptions}
                        value={typesOptions.filter((opt) =>
                            opt.value == form.organizationType
                        )}
                        onChange={(selected) =>
                            setForm({
                                ...form,
                                organizationType: selected?.value
                            })
                        }
                    />
                    {errors.organizationType && (
                        <Typography color="error" variant="caption">{errors.organizationType}</Typography>
                    )}

                    <Typography sx={{ mt: 2, mb: 1 }}>
                        Класове данни <span style={{ color: theme.palette.error.main }}>*</span>
                    </Typography>
                    <Select
                        placeholder="Изберете Класове данни"
                        isMulti
                        closeMenuOnSelect={false}
                        components={animatedComponents}
                        menuPortalTarget={document.body}
                        menuPosition={"fixed"}
                        styles={customStyles}
                        options={dataClassesOptions}
                        value={dataClassesOptions.filter((opt) =>
                            form.dataClasses?.includes(opt.value)
                        )}
                        onChange={(selected) =>
                            setForm({
                                ...form,
                                dataClasses: selected.map((s) => s.value)
                            })
                        }
                    />
                    {errors.dataClasses && (
                        <Typography color="error" variant="caption">{errors.dataClasses}</Typography>
                    )}
                    <SectionTitle
                        title="Подател на данни за транспортна инфраструктура"
                        tooltip="Подател на DateX данни"
                    />

                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={form.is_datex_listed}
                                onChange={(e) =>
                                    setForm({ ...form, is_datex_listed: e.target.checked })
                                }
                            />
                        }
                        label="Статични данни"
                    />

                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={form.supports_datex_realtime}
                                onChange={(e) =>
                                    setForm({ ...form, supports_datex_realtime: e.target.checked })
                                }
                            />
                        }
                        label="Динамични данни"
                    />

                    <SectionTitle
                        title="Подател на данни за обществен транспорт"
                        tooltip="Подател на GTFS данни"
                    />
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={form.is_gtfs_listed}
                                onChange={(e) =>
                                    setForm({ ...form, is_gtfs_listed: e.target.checked })
                                }
                            />
                        }
                        label="Статични данни"
                    />

                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={form.supports_gtfs_realtime}
                                onChange={(e) =>
                                    setForm({ ...form, supports_gtfs_realtime: e.target.checked })
                                }
                            />
                        }
                        label="Динамични данни"
                    />

                </DialogContent>

                <DialogActions>
                    <Button onClick={onClose} disabled={saving}>
                        Отказ
                    </Button>

                    <Button
                        onClick={handleSave}
                        disabled={saving}
                        variant="contained"
                        color="success"
                        startIcon={!saving ? <SaveIcon /> : null}
                    >
                        {saving ? <CircularProgress size={22} /> : "Запази"}
                    </Button>
                </DialogActions>
            </Dialog >

            <Snackbar
                open={snackbar.open}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                autoHideDuration={2500}
            >
                <Alert severity={snackbar.type}>{snackbar.msg}</Alert>
            </Snackbar>
        </>
    );
}