import * as React from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledBox = styled(Box)(() => ({
    '& .ql-editor img': { maxWidth: '100px' },
    '& .ql-container': { minHeight: '400px' },
    minHeight: '420px',
    width: '100%',
}));

export type Props = {
    id?: string;
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
};

const QuillEditor = ({ id, value, onChange, placeholder = '' }: Props) => {
    const editorRef = React.useRef<HTMLDivElement | null>(null);
    const quillRef = React.useRef<Quill | null>(null);
    const settingRef = React.useRef(false);

    React.useEffect(() => {
        if (!editorRef.current || typeof window === 'undefined') return;

        const editor = new Quill(editorRef.current, {
            theme: 'snow',
            placeholder,
            modules: {
                toolbar: [
                    [{ header: [1, 2, 3, false] }],
                    ['bold', 'italic', 'underline', 'blockquote'],
                    [{ color: [] }, { background: [] }],
                    [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
                    [{ align: [] }],
                    ['link', 'image'],
                    ['clean'],
                ],
                clipboard: { matchVisual: true },
            },
        });

        quillRef.current = editor;
        settingRef.current = true;
        editor.clipboard.dangerouslyPasteHTML(value || '', 'silent');
        settingRef.current = false;

        const handleChange = () => {
            if (settingRef.current) return;
            onChange(editor.root.innerHTML);
        };
        editor.on('text-change', handleChange);

        return () => {
            editor.off('text-change', handleChange);
            if (editorRef.current) editorRef.current.innerHTML = '';
            quillRef.current = null;
        };
    }, []);

    React.useEffect(() => {
        const elem = quillRef.current;
        if (!elem) return;
        const current = elem.root.innerHTML;
        if (current !== value) {
            const sel = elem.getSelection();
            settingRef.current = true;
            elem.clipboard.dangerouslyPasteHTML(value || '', 'silent');
            if (sel) elem.setSelection(sel);
            settingRef.current = false;
        }
    }, [value]);

    return <StyledBox id={id} ref={editorRef} />;
};

export default QuillEditor;
