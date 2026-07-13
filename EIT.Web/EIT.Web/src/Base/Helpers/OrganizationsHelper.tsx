import axios from "axios";

export const getOrganizationData = (searchUrl: string, query: any) => {
    return new Promise((resolve, reject) => {
        axios
            .post(searchUrl, query, {
                headers: { 'Access-Control-Allow-Origin': '*', accept: 'text/plain' },
            })
            .then((response) => {
                if (response.data && response.data.result.length > 0) {
                    resolve(response.data.result);
                } else {
                    reject('Invalid EIK format.');
                }
            })
            .catch((error) => {
                reject(error);
            });
    })
}