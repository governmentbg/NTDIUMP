import * as React from 'react';
import { connect } from 'react-redux';



interface ParentProps {
  
}

interface OwnProps { 
}
type Props = ParentProps & OwnProps

interface State {
    credentialsRestoreAttempted: boolean;
    urlPrefix:string;
}

class AuthPage extends React.Component<Props, State> {
    constructor(props: Props) {
        super(props);
    }
    componentDidMount() {
        window.opener?.postMessage({ type: "auth-success", continue: true }, "*");
    }
//    loginWithPopup=()=>{
//         const popup = window.open(
//             "https://localhost:3001/#/auth",
//             "authPopup",
//             "width=600,height=700"
//         );
//         const listener = (event: MessageEvent) => {
//             if (event.data.type === "auth-success") {
//             console.log("auth success - can continue:", event.data.continue);

//             window.removeEventListener("message", listener);
//             popup?.close();
//             }
//         };
//         window.addEventListener("message", listener);
//     }
    render() {
        return (
            <div>
                {"loading"}
                {/* <button onClick={()=>{
                    
                }}>{"auth success"}</button>
                <button onClick={()=>{this.loginWithPopup()}}>{"login"}</button>
                
                <button onClick={()=>{new BroadcastChannel("eauth").postMessage({message: "success"})}}>{"broadcast"}</button> */}
            </div>
        );
    }
}


export default AuthPage
