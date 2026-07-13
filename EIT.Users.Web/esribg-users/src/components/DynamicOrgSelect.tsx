import { useState, useEffect } from "react";
import Select, { ActionMeta, SingleValue, MultiValue } from "react-select";
import makeAnimated from "react-select/animated";

export type SelectOption = {
    value: string;
    label: string;
};

const animatedComponents = makeAnimated();

const LEVELS: SelectOption[] = [
    { value: "1", label: "Ниво 1" },
    { value: "2", label: "Ниво 2" },
    { value: "3", label: "Ниво 3" },
    { value: "4", label: "Ниво 4" },
    { value: "5", label: "Национален оператор" },
];

const MUNICIPALITIES_BY_LEVEL: Record<string, SelectOption[]> = {
    "1": Array.from({ length: 10 }, (_, i) => ({ value: `m1-${i}`, label: `Община 1.${i + 1}` })),
    "2": Array.from({ length: 240 }, (_, i) => ({ value: `m2-${i}`, label: `Община 2.${i + 1}` })),
};

const REGIONS: SelectOption[] = [
    { value: "r1", label: "Регион 1" },
    { value: "r2", label: "Регион 2" },
];

const MUNICIPALITIES_BY_REGION: Record<string, SelectOption[]> = {
    r1: Array.from({ length: 5 }, (_, i) => ({ value: `r1-m${i}`, label: `Община R1.${i + 1}` })),
    r2: Array.from({ length: 8 }, (_, i) => ({ value: `r2-m${i}`, label: `Община R2.${i + 1}` })),
};

const ALL_MUNICIPALITIES: SelectOption[] = [
    ...Object.values(MUNICIPALITIES_BY_LEVEL).flat(),
    ...Object.values(MUNICIPALITIES_BY_REGION).flat(),
];

type Props = {
    initialLevel?: string;
    initialRegions?: string[];
    initialMunicipalities?: string[];
    onChange?: (level?: string, regions?: string[], municipalities?: string[]) => void;
};

export default function DynamicOrgSelect({
    initialLevel,
    initialRegions,
    initialMunicipalities,
    onChange
}: Props) {
    const [level, setLevel] = useState<string | undefined>(initialLevel);
    const [regions, setRegions] = useState<string[]>(initialRegions || []);
    const [municipalities, setMunicipalities] = useState<string[]>(initialMunicipalities || []);
    const [municipalitiesOptions, setMunicipalitiesOptions] = useState<SelectOption[]>([]);

    const triggerChange = (lvl?: string, regs?: string[], mun?: string[]) => {
        onChange?.(lvl, regs, mun);
    };

    useEffect(() => {
        if (level === "1" || level === "2") {
            setMunicipalitiesOptions(MUNICIPALITIES_BY_LEVEL[level] || []);
            setRegions([]);
        } else if (level === "3" || level === "4") {
            const munOptions = regions.flatMap(r => MUNICIPALITIES_BY_REGION[r] || []);
            setMunicipalitiesOptions(munOptions);
            if (level === "4") {
                setMunicipalities(munOptions.map(m => m.value));
            } else {
                setMunicipalities([]);
            }
            triggerChange(level, regions, municipalities);
        } else if (level === "5") {
            setMunicipalitiesOptions(ALL_MUNICIPALITIES);
            setRegions([]);
            setMunicipalities(ALL_MUNICIPALITIES.map(m => m.value));
            triggerChange(level, [], ALL_MUNICIPALITIES.map(m => m.value));
        } else {
            setMunicipalitiesOptions([]);
            setRegions([]);
            setMunicipalities([]);
            triggerChange(level, [], []);
        }
    }, [level, regions]);

    const handleLevelChange = (
        selected: SingleValue<SelectOption> | MultiValue<SelectOption>,
        actionMeta: ActionMeta<SelectOption>
    ) => {
        const single = Array.isArray(selected) ? selected[0] : selected;
        const newLevel = single?.value;
        setLevel(newLevel);
        setRegions([]);
        setMunicipalities([]);
        triggerChange(newLevel, [], []);
    };

    const handleRegionsChange = (selected: MultiValue<SelectOption>, actionMeta: ActionMeta<SelectOption>) => {
        const values = selected.map(s => s.value);
        setRegions(values);

        if (level === "4") {
            const munOptions = values.flatMap(r => MUNICIPALITIES_BY_REGION[r] || []);
            setMunicipalities(munOptions.map(m => m.value));
            triggerChange(level, values, munOptions.map(m => m.value));
        } else {
            setMunicipalities([]);
            triggerChange(level, values, []);
        }
    };

    const handleMunicipalitiesChange = (selected: MultiValue<SelectOption>, actionMeta: ActionMeta<SelectOption>) => {
        const values = selected.map(s => s.value);
        setMunicipalities(values);
        triggerChange(level, regions, values);
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Select
                placeholder="Изберете ниво"
                options={LEVELS}
                value={LEVELS.find(opt => opt.value === level) || null}
                onChange={handleLevelChange}
                components={animatedComponents}
            />

            {(level === "3" || level === "4") && (
                <Select
                    placeholder="Изберете регион(и)"
                    options={REGIONS}
                    value={REGIONS.filter(r => regions.includes(r.value))}
                    onChange={handleRegionsChange}
                    components={animatedComponents}
                    isMulti
                    closeMenuOnSelect={false}
                />
            )}

            {(level && (level === "1" || level === "2" || level === "3" || level === "4" || level === "5")) && (
                <Select
                    placeholder="Общини"
                    isMulti
                    closeMenuOnSelect={false}
                    options={municipalitiesOptions}
                    value={municipalitiesOptions.filter(m => municipalities.includes(m.value))}
                    onChange={handleMunicipalitiesChange}
                    components={animatedComponents}
                    isDisabled={level === "4" || level === "5"}
                />
            )}
        </div>
    );
}
