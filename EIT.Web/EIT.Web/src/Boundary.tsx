import * as React from 'react';
import { ErrorInfo } from 'react';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import { Box, Container, Typography } from '@mui/material';

type Props = Record<string, unknown>;
type State = {
    hasError: boolean;
    errorInfo: string;
    errorMessage: string;
    errorStack?: string;
};

class ErrorBoundary extends React.Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, errorInfo: '', errorMessage: '', errorStack: '' };
    }

    static getDerivedStateFromError(error: Error) {
        return { hasError: true };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.warn(error);
        console.warn(errorInfo);
        this.setState({
            hasError: true,
            errorInfo: errorInfo.componentStack,
            errorMessage: error.message,
            errorStack: error.stack,
        });
    }

    render() {
        return this.state.hasError ? (
            <div>
                <Container maxWidth="md" style={{ marginTop: '5rem' }}>
                    <div style={{ textAlign: 'center' }}>
                        <ErrorOutlineRoundedIcon style={{ color: '#FF5732', width: '10rem', height: '10rem' }} />
                        <Typography variant={'h6'}>{'Възникна грешка!'}</Typography>
                    </div>
                    <br />
                    <div style={{ textAlign: 'center' }}>
                        <Typography variant={'h6'}>
                            {'Моля, изпратете следните съобщения до системните администратори:'}
                        </Typography>
                    </div>
                    <br />
                    <div>
                        <Typography variant={'body1'}>
                            <Box fontWeight="fontWeightMedium" m={1}>
                                {this.state.errorMessage}
                            </Box>
                        </Typography>
                    </div>
                    <br />
                    <div>
                        <Typography variant={'body1'}>{this.state.errorStack}</Typography>
                    </div>
                    <br />
                    <div>
                        <Typography variant={'body1'}>{this.state.errorInfo}</Typography>
                    </div>
                </Container>
            </div>
        ) : (
            this.props.children as JSX.Element | JSX.Element[]
        );
    }
}

export default ErrorBoundary;
