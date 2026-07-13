import * as React from "react";
import { Box, Tabs, Tab, Paper, TextField, Stack, Typography } from "@mui/material";
import QuillEditor from "./QuillEditor";

export type Lang = "bg" | "en";

export type TabValue = {
    title: { bg: string; en: string };
    content: { bg: string; en: string };
};

export type FormProps = {
    initialValue?: Partial<TabValue>;
    onChange: (key: string, value: string) => void;
    placeholderBg: string;
    placeholderEn: string;
    value?: IValueObj
};
interface IValueObj {
    titleBg: string;
    bodyBg: string;
    titleEn: string;
    bodyEn: string;
}

const RichTextFormEdit = ({ initialValue, value, onChange, placeholderBg, placeholderEn }: FormProps) => {
    const [tab, setTab] = React.useState<Lang>("bg");
    const [rendered, setRendered] = React.useState<{ bg: boolean; en: boolean }>({ bg: true, en: false });
    const [localValue, setLocalValue] = React.useState<IValueObj>(value as any);
     React.useEffect(()=>{
        if(value)
            setLocalValue(value)
    }, [])
    React.useEffect(()=>{
        if(value)
            setLocalValue(value)
    }, [value])

    const handleTitle = (key:string) => (e: React.ChangeEvent<HTMLInputElement>) => {
        if (onChange) {
            onChange(key, e.target.value);
        }
    };

    const handleContent = (key: string, html: string) => {
        if (onChange) {
            onChange(key, html);
        }
    };

    const changeTab = (_: React.SyntheticEvent, next: Lang) => {
        setTab(next);
        setRendered((prev) => (next === "en" && !prev.en ? { ...prev, en: true } : prev));
    };

    return (
        <Paper component="form" elevation={2} sx={{ p: 2, maxWidth: 960, mx: "auto" }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 1 }}>
                <Tabs value={tab} onChange={changeTab} aria-label="language-tabs">
                    <Tab value="bg" label="БГ" />
                    <Tab value="en" label="EN" />
                </Tabs>
            </Stack>
            <Box sx={{ mb: 2 }}>
                <TextField
                    className={ "textFieldMultilineCreatePanel" }
                    fullWidth
                    InputLabelProps={{ className: "labelCreatePanel" }}
                    multiline={true}
                    rows={3}
                    label={tab === "bg" ? "Заглавие" : "Title"}
                    value={tab === "bg"? localValue?.titleBg : localValue?.titleEn}
                    onChange={handleTitle(tab === "bg"? 'titleBg': 'titleEn')}
                    placeholder={tab === "bg" ? "Заглавие" : "Title"}
                />
            </Box>
            <Box role="tabpanel" hidden={tab !== "bg"} id="tab-bg" aria-labelledby="tab-bg" sx={{ display: tab === "bg" ? "block" : "none" }}>
                {rendered.bg && localValue && (
                    <Paper variant="outlined" sx={{ p: 1 }}>
                        <Typography className={'text-highlight'}>Съдържание (БГ)</Typography>
                        <QuillEditor
                            id="content-bg"
                            value={localValue?.bodyBg}
                            onChange={(html:string)=>handleContent("bodyBg", html)}
                            placeholder={placeholderBg}
                        />
                    </Paper>
                )}
            </Box>

            <Box role="tabpanel" hidden={tab !== "en"} id="tab-en" aria-labelledby="tab-en" sx={{ display: tab === "en" ? "block" : "none" }}>
                {rendered.en && localValue && (
                    <Paper variant="outlined" sx={{ p: 1 }}>
                        <Typography className={'text-highlight'}>Content (EN)</Typography>
                        <QuillEditor
                            id="content-en"
                            value={localValue?.bodyEn}
                            onChange={(html:string)=>handleContent("bodyEn", html)}
                            placeholder={placeholderEn}
                        />
                    </Paper>
                )}
            </Box>
        </Paper>
    );
}

export default RichTextFormEdit;
