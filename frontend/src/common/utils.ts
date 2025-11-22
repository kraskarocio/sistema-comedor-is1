const ERROR_DEFAULT = 'Something went wrong. Please try again.';

export function handleError(errorText: string, errorDefault = ERROR_DEFAULT): Error {
    let message: string;

    try {
        const errorJson = JSON.parse(errorText);
        message = errorJson.detail ?? errorText;
    } catch {
        message = errorDefault;
    }

    return new Error(message);
}
