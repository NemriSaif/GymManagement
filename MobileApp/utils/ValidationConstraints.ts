export const validateString = (id: string, value: string): string | undefined => {
    if (!value || value.trim() === "") {
        return "This field is required";
    }
    return undefined;
};

export const validateEmail = (id: string, value: string): string | undefined => {
    if (!value || value.trim() === "") {
        return "Email is required";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
        return "Please enter a valid email address";
    }

    return undefined;
};

export const validatePassword = (id: string, value: string): string | undefined => {
    if (!value || value.trim() === "") {
        return "Password is required";
    }

    if (value.length < 6) {
        return "Password must be at least 6 characters long";
    }

    return undefined;
};

export const validateNumber = (id: string, value: string): string | undefined => {
    if (!value || value.trim() === "") {
        return "This field is required";
    }

    const num = parseFloat(value);
    if (isNaN(num)) {
        return "Please enter a valid number";
    }

    return undefined;
};

export const validateCreditCardNumber = (id: string, value: string): string | undefined => {
    if (!value || value.trim() === "") {
        return "Credit card number is required";
    }

    // Remove spaces and dashes
    const cleanValue = value.replace(/[\s-]/g, "");

    // Check if it's all digits and length is between 13-19
    if (!/^\d{13,19}$/.test(cleanValue)) {
        return "Please enter a valid credit card number";
    }

    return undefined;
};

export const validateExpiryDate = (id: string, value: string): string | undefined => {
    if (!value || value.trim() === "") {
        return "Expiry date is required";
    }

    // Check MM/YY format
    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    if (!expiryRegex.test(value)) {
        return "Please enter a valid expiry date (MM/YY)";
    }

    return undefined;
};

export const validateCVV = (id: string, value: string): string | undefined => {
    if (!value || value.trim() === "") {
        return "CVV is required";
    }

    if (!/^\d{3,4}$/.test(value)) {
        return "Please enter a valid CVV";
    }

    return undefined;
};