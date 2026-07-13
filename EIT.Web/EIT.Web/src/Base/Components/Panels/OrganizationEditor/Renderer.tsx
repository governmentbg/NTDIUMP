import { TextField, Paper, Grid, Typography, Button, IconButton, Link } from '@mui/material';
import React, { useEffect } from 'react';
import { IField, IFieldError, IHyperlink, IOrganizationData, ISubSection } from './IOrganizationEditor';
import OptionsField from './OptionsField';
import OriginPicker from './OriginPicker';
import AddBoxIcon from '@mui/icons-material/AddBox';
import CloseIcon from '@mui/icons-material/Close';
import Regix from './Regix';
import CountryOptions from './CountryOptions';
import NetworkOperatorType from './NetworkOperatorType';

export const renderField = (
    field: IField,
    key: string,
    value: string,
    handleOnChange: (value: string, key: string) => void,
    fieldError: IFieldError,
    disabled?: boolean,
    origin?: string,
) => {
    switch (field.type) {
        case 'radioButtons':
            return (
                <Grid item key={key} xs={12}>
                    <OriginPicker
                        field={field}
                        errors={fieldError}
                        value={value}
                        disabled={disabled}
                        origin={origin}
                        onChange={(value, key) => handleOnChange(value, key)}
                    />
                </Grid>
            );
        case 'select':
            return (
                <Grid item key={key} xs={12}>
                    <OptionsField
                        fieldKey={key}
                        disabled={disabled as boolean}
                        fieldInfo={field}
                        value={value}
                        key={key}
                        fieldError={fieldError}
                        style={{ width: '100%' }}
                        onChange={(value) => handleOnChange(value, key)}
                    />
                </Grid>
            );
        case 'selectCountry':
            return origin == "Foreign"? (
                <Grid item key={key} xs={12}>
                    <CountryOptions
                        fieldKey={key}
                        disabled={disabled}
                        fieldInfo={field}
                        value={value}
                        key={key}
                        fieldError={fieldError}
                        style={{ width: '100%' }}
                        onChange={(value) => handleOnChange(value, key)}
                    />
                </Grid>
            ): null;
        case 'textInput':
            return (
                <Grid item key={key} xs={12}>
                    <TextField
                         className={'textFieldCreatePanel'}
                        label={field.label}
                        fullWidth
                        InputLabelProps={{ className: 'labelCreatePanel' }}
                        data-testid={`createOrganization-${key}`}
                        inputProps={{'data-testid':`createOrganization-textInput-${key}` }}
                        id={`text-input-${key}`}
                        value={value || ''}
                        error={fieldError ? fieldError.error : false}
                        helperText={fieldError ? fieldError.message : ''}
                        onChange={(event) => handleOnChange(event.target.value)}
                    />
                </Grid>
            );
        case 'regix':
            return (
                <Grid item key={key} xs={12}>
                    <Regix
                        value={value}
                        field={field as any}
                    />
                </Grid>
            );
        default:
            return null;
    }
};

interface IHyperlinkError {
    name: IFieldError;
    url: IFieldError;
}

export const renderSubSection = (
    subSection: ISubSection,
    index: number,
    hyperlinks: IHyperlink[],
    setHyperlinks: React.Dispatch<React.SetStateAction<IHyperlink[]>>,
) => {
    const [hyperLink, setHyperlink] = React.useState<IHyperlink>({
        name: '',
        description: '',
        url: '',
        typeid: index + 1,
    });

    const [hyperLinkErrors, setHyperlinkErrors] = React.useState<IHyperlinkError>({
        name: { error: false },
        url: { error: false },
    });
    const [currentHyperLinks, setCurrentHyperLinks] = React.useState<IHyperlink[]>([]);

    useEffect(() => {
        setCurrentHyperLinks(hyperlinks.filter((link) => link.typeid === index + 1));
    }, [hyperlinks]);

    const validateHyperLink = (hyperLink: IHyperlink) => {
        let isValid = true;
        if (!hyperLink.name) {
            setHyperlinkErrors({ ...hyperLinkErrors, name: { error: !hyperLink.name } });
            isValid = false;
        }
        if (!hyperLink.url) {
            setHyperlinkErrors({ ...hyperLinkErrors, url: { error: !hyperLink.url } });
            isValid = false;
        }
        if (!/^https?:\/\/.+/.test(hyperLink.url)) {
            setHyperlinkErrors({
                ...hyperLinkErrors,
                url: { error: true, message: subSection.fields.url.errorMessage || 'Invalid URL format.' },
            });
            isValid = false;
        }
        return isValid;
    };
    const handleOnChange = (value: string, key: string) => {
        setHyperlink((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        if (!validateHyperLink(hyperLink)) {
            return;
        }
        setHyperlinks((prev) => [...prev, hyperLink]);
        setCurrentHyperLinks((prev) => [...prev, hyperLink]);
        setHyperlink({ name: '', description: '', url: '', typeid: index + 1 });
    };

    const handleDeleteHyperLink = (key: number) => {
        let updatedHyperLink = [...currentHyperLinks];
        updatedHyperLink.splice(key, 1);
        const otherLinks = hyperlinks.filter((link) => link.typeid != index + 1);
        // setCurrentHyperLinks(updatedHyperLink);
        setHyperlinks([...otherLinks, ...updatedHyperLink]);
    };

    return (
        <Paper style={{ padding: '16px'}}>
            <Grid container spacing={2}>
                <Grid item xs={12} spacing={2}>
                    <Typography className={'text'}>
                        {subSection.label}
                    </Typography>
                </Grid>
                

                {Object.keys(subSection.fields).map((key) => {
                    const field = subSection.fields[key];
                    return (
                        <Grid container item key={key} xs={12} spacing={2}>
                            {renderField(
                                field,
                                key,
                                hyperLink[key],
                                (value) => handleOnChange(value, key),
                                hyperLinkErrors[key] || { error: false },
                            )}
                        </Grid>
                    );
                })}
                <Grid container item xs={12} spacing={2}>
                    {Object.keys(currentHyperLinks).length > 0
                        ? Object.keys(currentHyperLinks).map((key) => {
                            const link = currentHyperLinks[key];
                            return (
                                <Grid
                                    xs={12}
                                    item
                                    style={{display: 'flex', alignItems: 'center', borderBottom: '1px solid #015B94', marginLeft: '16px', paddingTop: '16px', paddingLeft: '0px', paddingBottom: '8px'}}
                                >
                                    <Typography key={`textField-${key}`} className={'text'} style={{ flex: 1, display: 'flex' }}>
                                        {link.name}{' '}
                                            <Link
                                            className={'link'}
                                            href={link.url}
                                            target="_blank"
                                            underline="always"
                                            style={{ marginLeft: '16px' }}
                                        >
                                            Линк
                                        </Link>
                                    </Typography>
                                    
                                    <IconButton
                                        className={'small-button primary'}
                                        data-testid={`deleteButton-${key}`}
                                        
                                        onClick={() => handleDeleteHyperLink(Number(key))}
                                    >
                                        <CloseIcon style={{ width: '20px', height: '20px', color: 'white' }} />
                                    </IconButton>
                                </Grid>
                            );
                        })
                        : null}
                    <Grid item xs={12} justifyContent={'center'} alignItems={'end'}>
                        <IconButton className={'small-button primary'} onClick={(event) => handleClick(event)}>
                            <AddBoxIcon style={{ width: '20px', height: '20px', color: 'white' }} />
                        </IconButton>
                    </Grid>
                    
                </Grid>
            </Grid>
        </Paper>
    );
};
