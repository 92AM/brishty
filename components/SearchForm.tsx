import React, { useState } from 'react';
import AsyncLocationSearchTypeahead from './AsyncLocationSearchTypeahead';
import { useTypeaheadLocationSearch } from '../services/ApplicationEnvironmentConfigService';
import { validateAndExecuteSearch } from '../services/SearchService';

const inputItemClassName =
    'border-b-2 rounded h-14 w-full p-6 text-xl text-muted leading-tight focus:outline-none dark:bg-sunken';
const menuItemClassName = 'p-4 bg-surface text-xl truncate';
const typeAheadClassName = 'z-20 bg-gray-900';

const SearchForm = () => {
    const [input, setInput] = useState('');

    const onSearchChange = (e: any) => {
        setInput(e.target.value);
    };

    const onSearchSubmit = (e: any) => {
        e.preventDefault();
        validateAndExecuteSearch(input);
    };

    return (
        <form onSubmit={onSearchSubmit} className="pt-6 px-6 md:px-10 pb-10 mb-4 w-full">
            <div className="p-1">
                {!useTypeaheadLocationSearch() && (
                    <div className="bg-surface dark:bg-sunken flex items-center rounded-full shadow-xl divide-x">
                        <input
                            className="rounded-l-full h-16 w-full py-4 px-6 text-muted leading-tight focus:outline-none dark:bg-transparent"
                            type="search"
                            placeholder="City name"
                            value={input}
                            onChange={onSearchChange}
                            required
                        />
                        <button
                            className="flex items-center px-4 py-2 text-ink hover:bg-teal-400 hover:text-on-accent text-lg md:text-xl"
                            onClick={onSearchSubmit}
                        >
                            Search
                        </button>
                    </div>
                )}
                {useTypeaheadLocationSearch() && (
                    <div className="bg-surface dark:bg-sunken items-center shadow-xl divide-x">
                        <AsyncLocationSearchTypeahead
                            inputClassName={inputItemClassName}
                            menuItemClassName={menuItemClassName}
                            typeAheadClassName={typeAheadClassName}
                        />
                    </div>
                )}
            </div>
        </form>
    );
};

export default SearchForm;
