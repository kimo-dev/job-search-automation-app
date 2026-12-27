export function formatDate(dateString: string): string {
    if (!dateString) return "";

    return new Date(dateString).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

export function toDateInputValue(dateString: string): string {
    if (!dateString) return "";

    return new Date(dateString).toISOString().split("T")[0];
}