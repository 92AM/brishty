import React, { useState } from 'react';
import { useCookieContext } from '../contexts/CookieContext';
import { setConsentCookieValue } from '../services/CookieService';
import { COOKIE_CONSENT_NAME } from '../utility/constants';

const CookieModal = () => {
    const brishtyContext = useCookieContext();
    const { displayCookieConsentModal } = brishtyContext;

    const [showCookieModal, setShowCookieModal] = useState<boolean>(displayCookieConsentModal);

    const consentOnClickHandler = (): void => {
        setConsentCookieValue(COOKIE_CONSENT_NAME, 'true');
        setShowCookieModal(false);
    };

    return showCookieModal ? (
        <>
            <div className="justify-center items-center flex overflow-x-hidden overflow-y-auto fixed inset-0 z-50 outline-none focus:outline-none">
                <div className="relative w-auto my-6 mx-auto max-w-5xl">
                    <div className="p-4 border-0 rounded-lg shadow-lg relative flex flex-col w-full bg-page dark:bg-surface">
                        <div className="relative p-2 flex-auto">
                            <p className="my-2 text-ink-strong text-lg leading-relaxed">
                                To make Brishty work, we log user data. By using Brishty, you agree to our{' '}
                                <a className={'font-semibold'} href={'/privacy-policy'}>
                                    Privacy Policy
                                </a>
                                .
                            </p>
                        </div>
                        <div className="p-2 flex justify-center">
                            <button
                                className="bg-gray-900 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500 text-white text-xl font-bold py-4 px-8 rounded-md justify-center item-center"
                                onClick={() => consentOnClickHandler()}
                            >
                                Ok cool!
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="opacity-90 fixed inset-0 z-40 bg-gray-900" />
        </>
    ) : null;
};

export default CookieModal;
