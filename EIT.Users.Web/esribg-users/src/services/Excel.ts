class Excel {
  async downloadExcel(
    authFetch: (url: string, options?: RequestInit) => Promise<Response>,
    path: string,
    filters: any,
    fileName: string
  ): Promise<void> {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 19).replace(/[-T:]/g, "");

    try {
      const response = await authFetch(`${window.config?.API_URL}${path}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(filters),
      });

      if (!response.ok) {
        throw new Error(`Failed to download file. Status: ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", `${fileName}_${dateStr}.xlsx`);
      document.body.appendChild(link);
      link.click();

      window.URL.revokeObjectURL(url);
      link.remove();
    } catch (error) {
      console.error("Error downloading Excel file:", error);
    }
  }
}

export const excel = new Excel();
