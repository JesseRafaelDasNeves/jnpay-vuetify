import type { Invoice } from "@/interfaces/invoice.interface";

const BASE_URL = "http://localhost:8080/invoice";

export const invoiceService = {
  async getAll(): Promise<Invoice[]> {
    const response = await fetch(`${BASE_URL}`);
    if (!response.ok) throw new Error("Erro ao buscar faturas");
    return response.json();
  },

  async getById(id: number | string): Promise<Invoice> {
    const response = await fetch(`${BASE_URL}/${id}`);
    if (!response.ok) throw new Error("Erro ao buscar detalhes da fatura");
    return response.json();
  },

  async create(data: Partial<Invoice>): Promise<Invoice> {
    const response = await fetch(`${BASE_URL}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Erro ao criar fatura");
    return response.json();
  },

  async update(id: number | string, data: Partial<Invoice>): Promise<Invoice> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Erro ao atualizar fatura");
    return response.json();
  },

  async delete(id: number | string): Promise<void> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Erro ao excluir fatura");
  },

  async pay(
    id: number | string,
    paidAmount: number | string,
  ): Promise<Invoice> {
    const response = await fetch(`${BASE_URL}/${id}/pay`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paidAmount }),
    });
    if (!response.ok) throw new Error("Erro ao processar pagamento");
    return response.json();
  },
};
