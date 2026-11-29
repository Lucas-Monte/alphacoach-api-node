import { BusinessError, CheckInError } from "../errors/AppError";
import { somarMinutos } from "../utils/datas";

// Regras que ficavam na entidade AgendaTreino.java.

// O check-in só pode ser feito entre 30 minutos antes e 30 minutos depois
// do horário marcado, e uma única vez.
export function realizarCheckIn(agenda: { checkIn: boolean; data: Date }, agora: Date) {
  if (agenda.checkIn) throw new CheckInError("Check-in já realizado");
  if (agora > somarMinutos(agenda.data, 30)) {
    throw new CheckInError("Check-in não pode ser feito com 30 minutos de atraso");
  }
  if (agora < somarMinutos(agenda.data, -30)) {
    throw new CheckInError("Check-in só pode ser feito com até 30 minutos de antecedencia");
  }
}

export function validarCancelamentoCheckIn(checkIn: boolean) {
  if (!checkIn) throw new BusinessError("Check-in não realizado ainda");
}

export function validarReagendamento(novaData: Date, agora: Date) {
  if (novaData < agora) throw new BusinessError("Impossível alterar para uma data que ja passou!");
}
