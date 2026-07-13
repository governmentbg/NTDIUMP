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
    onChange: (value: Record<string, string>) => void;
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

const RichTextForm = ({ initialValue, value, onChange, placeholderBg, placeholderEn }: FormProps) => {
    const [tab, setTab] = React.useState<Lang>("bg");
    const [rendered, setRendered] = React.useState<{ bg: boolean; en: boolean }>({ bg: true, en: false });

    const [form, setForm] = React.useState<TabValue>({
        title: {
            bg: initialValue?.title?.bg ?? "",
            en: initialValue?.title?.en ?? "",
        },
        content: {
            bg: initialValue?.content?.bg ?? "",
            en: initialValue?.content?.en ?? "",
        },
    });

    React.useEffect(()=>{
        if(value)
        setForm({
            title: {
                bg: value?.titleBg ?? "",
                en: value?.titleEn ?? "",
            },
            content: {
                bg: value?.bodyBg ?? "",
                en: value?.bodyEn ?? "",
            },
        })
    }, [value])

    const handleTitle = (lang: Lang) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const _form = { ...form };
        _form.title[lang] = e.target.value;
        setForm(_form);
        if (typeof onChange === 'function') {
            onChange({
                titleBg: _form.title.bg,
                bodyBg: _form.content.bg,
                titleEn: _form.title.en,
                bodyEn: _form.content.en,
            });
        }
    };

    const handleContent = (lang: Lang) => (html: string) => {
        const _form = { ...form };
        _form.content[lang] = html;
        setForm(_form);
        if (typeof onChange === 'function') {
            onChange({
                titleBg: _form.title.bg,
                bodyBg: _form.content.bg,
                titleEn: _form.title.en,
                bodyEn: _form.content.en,
            });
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
                    style={{ whiteSpace: 'normal' }}
                    rows={3}
                    label={tab === "bg" ? "Заглавие" : "Title"}
                    value={form.title[tab]}
                    onChange={handleTitle(tab)}
                    placeholder={tab === "bg" ? "Заглавие" : "Title"}
                />
            </Box>
            <Box role="tabpanel" hidden={tab !== "bg"} id="tab-bg" aria-labelledby="tab-bg" sx={{ display: tab === "bg" ? "block" : "none" }}>
                {rendered.bg && (
                    <Paper variant="outlined" sx={{ p: 1 }}>
                        <Typography className={'text-highlight'}>Съдържание (БГ)</Typography>
                        <QuillEditor
                            id="content-bg"
                            value={form.content.bg}
                            onChange={handleContent("bg")}
                            placeholder={placeholderBg}
                        />
                    </Paper>
                )}
            </Box>

            <Box role="tabpanel" hidden={tab !== "en"} id="tab-en" aria-labelledby="tab-en" sx={{ display: tab === "en" ? "block" : "none" }}>
                {rendered.en && (
                    <Paper variant="outlined" sx={{ p: 1 }}>
                        <Typography className={'text-highlight'}>Content (EN)</Typography>
                        <QuillEditor
                            id="content-en"
                            value={form.content.en}
                            onChange={handleContent("en")}
                            placeholder={placeholderEn}
                        />
                    </Paper>
                )}
            </Box>
        </Paper>
    );
}

export default RichTextForm;
