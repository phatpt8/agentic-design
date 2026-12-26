import { createElement, forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';

/** Native text-like inputs. Labels are supplied by the consuming form. */
export type TextFieldProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'children' | 'dangerouslySetInnerHTML'> & {
  type?: 'text' | 'email' | 'tel' | 'url' | 'search';
};
export type CheckboxProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'children' | 'dangerouslySetInnerHTML'>;
export type RadioProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'children' | 'dangerouslySetInnerHTML'>;
/** The initial contract covers native single-select only. */
export type SelectProps = Omit<ComponentPropsWithoutRef<'select'>, 'multiple' | 'size' | 'value' | 'defaultValue'> & {
  multiple?: false;
  size?: 1;
  value?: string | number;
  defaultValue?: string | number;
};

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField({ type = 'text', ...props }, ref) {
  return createElement('input', { ...props, type, ref });
});
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(props, ref) {
  return createElement('input', { ...props, type: 'checkbox', ref });
});
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(props, ref) {
  return createElement('input', { ...props, type: 'radio', ref });
});
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(props, ref) {
  return createElement('select', { ...props, ref });
});
