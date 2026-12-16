import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InquiryForm } from "@/components/site/forms";

const mocks = vi.hoisted(() => ({ insert: vi.fn(), open: vi.fn() }));
vi.mock("@/data/catalog", () => ({ useSettings: () => ({ whatsapp_number: "595981000000" }) }));
vi.mock("@/services/whatsapp", () => ({ openWhatsApp: mocks.open }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ insert: mocks.insert }) } }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("Consulta breve", () => {
  it.each(["contacto", "distribuidores"] as const)("permite consultar con solo nombre y WhatsApp: %s", kind => {
    render(<InquiryForm kind={kind}/>);
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Cliente de prueba" } });
    fireEvent.change(screen.getByLabelText("WhatsApp"), { target: { value: "0981000000" } });
    const button = screen.getByRole("button", { name: "Enviar consulta" });
    const form = button.closest("form")!;
    expect(form.checkValidity()).toBe(true);
    fireEvent.submit(form);
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ kind, name: "Cliente de prueba", phone: "0981000000", email: "", city: "", message: "" }));
    expect(mocks.open).toHaveBeenCalledWith("595981000000", expect.stringContaining("Nombre: Cliente de prueba"));
    expect(mocks.open.mock.calls[0]?.[1]).not.toContain("Email:");
  });
  it("no permite enviar sin nombre o WhatsApp", () => {
    render(<InquiryForm kind="distribuidores"/>);
    const name = screen.getByLabelText("Nombre") as HTMLInputElement;
    const phone = screen.getByLabelText("WhatsApp") as HTMLInputElement;
    expect(name.checkValidity()).toBe(false);
    expect(phone.checkValidity()).toBe(false);
  });
});