import { createElement, forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

/** Native React attributes with an optional set of component-owned attributes removed. */
type NativeProps<Tag extends 'input' | 'button' | 'label' | 'textarea', Owned extends PropertyKey = never> =
  Omit<ComponentPropsWithoutRef<Tag>, Owned>;

/** A native form with a URL action; submission and validation remain browser-owned. */
export type FormProps = Omit<ComponentPropsWithoutRef<'form'>, 'action' | 'dangerouslySetInnerHTML'> & {
  action?: string;
};
export const Form = forwardRef<HTMLFormElement, FormProps>(function Form({action, ...props}, ref) {
  if (action !== undefined && typeof action !== 'string') throw new TypeError('Form action must be a URL string');
  return createElement('form', {...props, action, ref});
});

export type ButtonProps = NativeProps<'button'>;
export type LabelProps = NativeProps<'label'>;
/** A visible legend names the group; children remain native form controls. */
export type FieldGroupProps = Omit<ComponentPropsWithoutRef<'fieldset'>, 'children' | 'dangerouslySetInnerHTML'> & {
  legend: string;
  children: ReactNode;
};
/** Use defaultValue for uncontrolled text; React does not support textarea children. */
export type TextareaProps = NativeProps<'textarea', 'children' | 'dangerouslySetInnerHTML'>;

/** Native text-like inputs. Labels are supplied by the consuming form. */
export type TextFieldProps = NativeProps<'input', 'type' | 'children' | 'dangerouslySetInnerHTML'> & {
  type?: 'text' | 'email' | 'tel' | 'url' | 'search';
};
export type CheckboxProps = NativeProps<'input', 'type' | 'children' | 'dangerouslySetInnerHTML'>;
export type RadioProps = NativeProps<'input', 'type' | 'children' | 'dangerouslySetInnerHTML'>;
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
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({className, ...props}, ref) {
  return createElement('select', { ...props, className: ['ad-select', className].filter(Boolean).join(' '), ref });
});

/** Defaults to a non-submitting button; use type="submit" for form submission. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ type = 'button', className, ...props }, ref) {
  return createElement('button', { ...props, type, className: ['ad-button', className].filter(Boolean).join(' '), ref });
});
export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(props, ref) {
  return createElement('label', { ...props, ref });
});
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(props, ref) {
  return createElement('textarea', { ...props, ref });
});

/** Groups related controls using the browser's fieldset and legend semantics. */
export const FieldGroup = forwardRef<HTMLFieldSetElement, FieldGroupProps>(function FieldGroup({ legend, children, ...props }, ref) {
  return createElement('fieldset', { ...props, ref }, createElement('legend', null, legend), children);
});
