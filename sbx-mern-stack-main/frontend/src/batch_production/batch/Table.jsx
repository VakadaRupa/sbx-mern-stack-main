import React from 'react';
import { CustomTable } from '../../components';

export const Table = ({ columns, data, onViewRow, onEditRow, onDeleteRow }) => {
    return (
        <CustomTable
            columns={columns}
            data={data}
            onViewRow={onViewRow}
            onEditRow={onEditRow}
            onDeleteRow={onDeleteRow}
        />
    );
};
