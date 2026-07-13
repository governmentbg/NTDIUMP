import * as React from 'react';
import * as ReactDOM from 'react-dom';
import rootReducer from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/reducers/rootReducer';
import AppContainer from './AppContainer';
import '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/css/bundle.scss';
import "./Base/css/custom.scss";
import '@arcgis/core/assets/esri/themes/light/main.css';
import "./Base/css/design.scss";
import { Provider } from 'react-redux';
import { configEsriInterceptors, registerEsriTokenInterceptor, registerResponseInterceptor } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/configEsri';
// import { configEsriInterceptors, registerEsriTokenInterceptor  } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/configEsri';
import { InitConfig, appConfig } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/configs/appConfig';
import { AuthProvider } from '../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';
import { HashRouter } from 'react-router-dom';
import config from '@arcgis/core/config';
import * as intl from "@arcgis/core/intl.js";

config.assetsPath = './assets';
config.fontsUrl = './result';

const initConfig = new InitConfig(registerEsriTokenInterceptor, configEsriInterceptors);

declare global {
    interface Window {
        configUrl: string;
        getCookie: (name: string) => string;
        eraseCookie: (name: string, paths: Array<string>) => void;
        setCookie: (name: string, value: string, days?: number) => void;
        log: (...arcgs: any) => void;
    }
    let log: (...arcgs: any) => void;
}

declare let webpack: { core: string; production: boolean; configFile: string };

if (window.origin.includes("localhost")) {
    var lang = window.getCookie("eit-lang");
    if(lang && lang=='en'){
        intl.setLocale("en");
        window.configUrl = `${window.origin}/BaseProject/Config/apps/config_EN.json`;
    } else {
        intl.setLocale("bg");
        window.configUrl = `${window.origin}/BaseProject/Config/apps/config.json`;
    }
} else {
    var lang = window.getCookie("eit-lang");
    if(lang && lang=='en'){
        intl.setLocale("en");
        window.configUrl = `${window.origin}/EIT.Web/BaseProject/Config/apps/config_EN.json`;
    } else {
        intl.setLocale("bg");
        window.configUrl = `${window.origin}/EIT.Web/BaseProject/Config/apps/config.json`;
    }
}
// import * as intl from "@arcgis/core/intl"
// intl.setLocale('bg')
initConfig.resolveConfig(window.configUrl ? window.configUrl : webpack.configFile).then((appConfig) => {
    ReactDOM.render(
        <Provider store={initConfig.configureStore(rootReducer, webpack.production)}>
            <AuthProvider>
                <HashRouter>
                    <AppContainer />
                </HashRouter>
            </AuthProvider>
        </Provider>,
        document.getElementById('app'),
    );
});

