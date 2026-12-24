"use client";

import { type ComponentProps, useId } from "react";

type Props = { rotulo: string; erro?: string } & (
  | ({ opcoes?: undefined } & ComponentProps<"input">)
  | ({ opcoes: { valor: number; texto: string }[] } & ComponentProps<"select">)
);

/** Um campo com o nome dele e, logo abaixo, o que corrigir. Com opções, é uma lista de escolha. */
export function Campo({ rotulo, erro, ...props }: Props) {
  const id = useId();
  const ligacao = { id, autoComplete: "off", "aria-invalid": Boolean(erro), "aria-describedby": erro ? `${id}-erro` : undefined };
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <Entrada {...props} {...ligacao} />
      {erro ? <p id={`${id}-erro`} className="erro">{erro}</p> : null}
    </div>
  );
}

function Entrada(props: Omit<Props, "rotulo" | "erro">) {
  if (!props.opcoes) return <input {...(props as ComponentProps<"input">)} />;
  const { opcoes, ...resto } = props;
  return (
    <select {...(resto as ComponentProps<"select">)}>
      <option value="">Escolha…</option>
      {opcoes.map(({ valor, texto }) => <option key={valor} value={valor}>{texto}</option>)}
    </select>
  );
}
