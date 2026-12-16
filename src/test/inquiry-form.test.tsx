import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InquiryForm } from "@/components/site/forms";

const mocks = vi.hoisted(() => ({ insert: vi.fn(), open: vi.fn() }));
vi.mock("@/data/catalog", () => ({ useSettings: () => ({ whatsapp_number: "595981000000" }) }));
vi.mock("@/services/whatsapp", () => ({ openWhatsApp: mocks.open }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ insert: mocks.insert }) } }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

function fill(name: string, value: string) {
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
}

describe("Consulta breve", () => {
  it("permite consultar con solo nombre y WhatsApp: contacto", () => {
    render(<InquiryForm kind="contacto"/>);
    fill("Nombre", "Cliente de prueba");
    fill("WhatsApp", "0981000000");
    const form = screen.getByRole("button", { name: "Enviar consulta" }).closest("form")!;
    expect(form.checkValidity()).toBe(true);
    fireEvent.submit(form);
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ kind: "contacto", name: "Cliente de prueba", phone: "0981000000", email: "", city: "", message: "" }));
    expect(mocks.open).toHaveBeenCalledWith("595981000000", expect.stringContaining("Nombre: Cliente de prueba"));
    expect(mocks.open.mock.calls[0]?.[1]).not.toContain("Email:");
  });

  it("permite consultar con nombre, WhatsApp y ciudad: distribuidores", () => {
    render(<InquiryForm kind="distribuidores"/>);
    fill("Nombre", "Peluquería de prueba");
    fill("WhatsApp", "0981000000");
    fill("Ciudad", "Asunción");
    const form = screen.getByRole("button", { name: "Enviar consulta" }).closest("form")!;
    expect(form.checkValidity()).toBe(true);
    fireEvent.submit(form);
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ kind: "distribuidores", name: "Peluquería de prueba", phone: "0981000000", city: "Asunción" }));
    expect(mocks.open.mock.calls[0]?.[1]).toContain("Ciudad: Asunción");
  });

  it("no permite enviar sin nombre o WhatsApp", () => {
    render(<InquiryForm kind="distribuidores"/>);
    const name = screen.getByLabelText("Nombre") as HTMLInputElement;
    const phone = screen.getByLabelText("WhatsApp") as HTMLInputElement;
    expect(name.checkValidity()).toBe(false);
    expect(phone.checkValidity()).toBe(false);
  });

  it("no permite enviar sin ciudad en distribuidores", () => {
    render(<InquiryForm kind="distribuidores"/>);
    fill("Nombre", "Peluquería de prueba");
    fill("WhatsApp", "0981000000");
    const city = screen.getByLabelText("Ciudad") as HTMLInputElement;
    expect(city.checkValidity()).toBe(false);
    expect(city.closest("form")!.checkValidity()).toBe(false);
    expect(mocks.insert).not.toHaveBeenCalled();
  });
});
