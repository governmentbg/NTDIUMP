import React from 'react';
import {MenuItem, ListItemText } from '@mui/material';
import { IButtonInfo } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Base/interfaces/reducers/IAppConfig';
import { useAuth } from '../../../../../../../Lib/JavaScript/ReactLib/V0.8/src/Context/AuthContext';

interface Props {
    items: { [key: string]: IButtonInfo };
    handleClickProfile: (event: React.MouseEvent<HTMLLIElement, MouseEvent>, key: string) => void;
    countData: { [key:string] : number}
}

const ProfileItems: React.FC<Props> = ({ items, handleClickProfile, countData }) => {
    const { hasPermissions } = useAuth();
    return (
        <>
            {Object.keys(items).map((key) => {
                const item = items[key]
                if (hasPermissions(item.permissions)) {
                    return (
                        <MenuItem key={key} className={'menu-item'} onClick={(event) => {
                            handleClickProfile(event, key);
                        }}>
                            <ListItemText
                                className={'menu-text'}
                            >{item.label}
                            {countData[key]? <span className={'profile-badge'}>{countData[key]}</span>: null}
                            </ListItemText>
                        </MenuItem>
                    );
                }
            })}
        </>
    );
};

export default ProfileItems;

