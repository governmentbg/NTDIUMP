import { useMemo } from "react";
import {
    Box,
    Typography,
    Chip,
    useTheme,
} from "@mui/material";
import Select from "react-select";
import makeAnimated from "react-select/animated";
import { MunicipalityOption } from "../pages/nap/NAPOrganizations/NAPOrganizations";
import { SelectOpt } from "./EditOrgDialog";

const LEVEL_ID = {
    NATIONAL: "1",
    REGIONAL: "2",
    OBLAST: "3",
    MUN: "4",
} as const;

type Props = {
    levelsOptions: SelectOpt[];
    municipalitiesData: MunicipalityOption[];
    selectedLevel: string | undefined;
    selectedMunicipalities: string[];
    onLevelChange: (levelId: string, municipalities: string[]) => void;
    onMunicipalitiesChange: (municipalities: string[]) => void;
    errorLevel?: string;
    errorMunicipalities?: string;
};

export default function LevelMunicipalitySelector({
    levelsOptions,
    municipalitiesData,
    selectedLevel,
    selectedMunicipalities,
    onLevelChange,
    onMunicipalitiesChange,
    errorLevel,
    errorMunicipalities,
}: Props) {
    const theme = useTheme();
    const animatedComponents = makeAnimated();

    const customStyles = {
        control: (base: any, state: any) => ({
            ...base,
            backgroundColor: theme.palette.background.paper,
            borderColor: state.isFocused ? theme.palette.primary.main : theme.palette.divider,
            boxShadow: state.isFocused ? `0 0 0 2px ${theme.palette.primary.main}33` : "none",
            "&:hover": { borderColor: theme.palette.primary.main },
            color: theme.palette.text.primary,
        }),
        menu: (base: any) => ({ ...base, backgroundColor: theme.palette.background.paper, zIndex: 9999 }),
        menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
        option: (base: any, state: any) => ({
            ...base,
            backgroundColor: state.isSelected
                ? theme.palette.primary.main
                : state.isFocused ? theme.palette.action.hover : "transparent",
            color: state.isSelected ? theme.palette.primary.contrastText : theme.palette.text.primary,
        }),
        multiValue: (base: any) => ({ ...base, backgroundColor: theme.palette.primary.light }),
        multiValueLabel: (base: any) => ({ ...base, color: theme.palette.primary.contrastText }),
        multiValueRemove: (base: any) => ({
            ...base,
            color: theme.palette.primary.contrastText,
            ":hover": { backgroundColor: theme.palette.primary.dark, color: theme.palette.primary.contrastText },
        }),
        placeholder: (base: any) => ({ ...base, color: theme.palette.text.disabled }),
        input: (base: any) => ({ ...base, color: theme.palette.text.primary }),
    };

    const selectedLevelOpt = levelsOptions.find(o => o.value === selectedLevel) ?? null;

    const allMuns = useMemo(() => municipalitiesData.map(m => ({ value: m.id, label: m.name })), [municipalitiesData]);

    const regions = useMemo(() => {
        const map = new Map<string, string>();
        municipalitiesData.forEach(m => map.set(m.regionId, m.regionName));
        return Array.from(map.entries()).map(([id, name]) => ({ value: id, label: name }));
    }, [municipalitiesData]);

    const selectedRegionIds = useMemo(() => {
        const ids = new Set<string>();
        municipalitiesData.filter(m => selectedMunicipalities.includes(m.id)).forEach(m => ids.add(m.regionId));
        return Array.from(ids);
    }, [selectedMunicipalities, municipalitiesData]);

    const handleLevelSelect = (opt: SelectOpt | null) => {
        if (!opt) return;
        const muns = opt.value === LEVEL_ID.NATIONAL
            ? municipalitiesData.map(m => m.id)
            : [];
        onLevelChange(opt.value, muns);
    };

    const handleSingleMunChange = (opt: SelectOpt | null) => {
        onMunicipalitiesChange(opt ? [opt.value] : []);
    };

    const handleRegionChange = (selected: readonly SelectOpt[]) => {
        const regionIds = selected.map(s => s.value);
        const muns = municipalitiesData
            .filter(m => regionIds.includes(m.regionId))
            .map(m => m.id);
        onMunicipalitiesChange(muns);
    };

    const handleRemoveMun = (munId: string) => {
        onMunicipalitiesChange(selectedMunicipalities.filter(id => id !== munId));
    };

    const errorColor = "#d32f2f"; // MUI error.main default

    return (
        <Box>
            <Typography sx={{ mt: 2, mb: 1 }}>
                Ниво / Вид оператор <span style={{ color: errorColor }}>*</span>
            </Typography>
            <Select
                placeholder="Изберете ниво"
                menuPortalTarget={document.body}
                menuPosition="fixed"
                styles={customStyles}
                options={levelsOptions}
                value={selectedLevelOpt}
                onChange={handleLevelSelect}
            />
            {errorLevel && <Typography color="error" variant="caption">{errorLevel}</Typography>}

            {/* Община */}
            {selectedLevel === LEVEL_ID.MUN && (
                <>
                    <Typography sx={{ mt: 2, mb: 1 }}>
                        Община <span style={{ color: errorColor }}>*</span>
                    </Typography>
                    <Select
                        placeholder="Изберете община"
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                        styles={customStyles}
                        options={allMuns}
                        value={allMuns.find(o => o.value === selectedMunicipalities[0]) ?? null}
                        onChange={handleSingleMunChange}
                    />
                </>
            )}

            {/* Областен оператор */}
            {selectedLevel === LEVEL_ID.OBLAST && (
                <>
                    <Typography sx={{ mt: 2, mb: 1 }}>
                        Област <span style={{ color: errorColor }}>*</span>
                    </Typography>
                    <Select
                        placeholder="Изберете област"
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                        styles={customStyles}
                        options={regions}
                        value={regions.find(r => selectedRegionIds[0] === r.value) ?? null}
                        onChange={(opt) => handleRegionChange(opt ? [opt] : [])}
                    />
                    {selectedMunicipalities.length > 0 && (
                        <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                            {municipalitiesData
                                .filter(m => selectedMunicipalities.includes(m.id))
                                .map(m => (
                                    <Chip
                                        key={m.id}
                                        label={m.name}
                                        size="small"
                                        onDelete={() => handleRemoveMun(m.id)}
                                    />
                                ))}
                        </Box>
                    )}
                </>
            )}

            {/* Регионален оператор */}
            {selectedLevel === LEVEL_ID.REGIONAL && (
                <>
                    <Typography sx={{ mt: 2, mb: 1 }}>
                        Области <span style={{ color: errorColor }}>*</span>
                    </Typography>
                    <Select
                        placeholder="Изберете области"
                        isMulti
                        closeMenuOnSelect={false}
                        components={animatedComponents}
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                        styles={customStyles}
                        options={regions}
                        value={regions.filter(r => selectedRegionIds.includes(r.value))}
                        onChange={handleRegionChange}
                    />
                    {selectedMunicipalities.length > 0 && (
                        <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                            {municipalitiesData
                                .filter(m => selectedMunicipalities.includes(m.id))
                                .map(m => (
                                    <Chip
                                        key={m.id}
                                        label={m.name}
                                        size="small"
                                        onDelete={() => handleRemoveMun(m.id)}
                                    />
                                ))}
                        </Box>
                    )}
                </>
            )}

            {/* Национален оператор */}
            {selectedLevel === LEVEL_ID.NATIONAL && (
                <Typography sx={{ mt: 1 }} variant="body2" color="text.secondary">
                    Автоматично избрани всички {municipalitiesData.length} общини в страната.
                </Typography>
            )}

            {errorMunicipalities && (
                <Typography color="error" variant="caption">{errorMunicipalities}</Typography>
            )}
        </Box>
    );
}
