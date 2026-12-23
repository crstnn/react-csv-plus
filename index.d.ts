import * as React from 'react';

export interface LabelKeyObject {
  label: string;
  key: string;
}

export type Headers = LabelKeyObject[] | string[];
export type Data = string | object[];

type ClickEvent = React.MouseEvent<HTMLAnchorElement>;
export type SyncClickHandler = (event: ClickEvent) => boolean | void;
export type AsyncClickHandler = (event: ClickEvent, done: (proceed?: boolean) => void) => void;

export interface CommonProps {
  headers?: Headers;
  separator?: string;
  enclosingCharacter?: string;
  escapeQuotes?: boolean;
  uFEFF?: boolean;
}

export interface LinkProps
  extends CommonProps,
    Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'> {
  data: Data | (() => Data | Promise<Data>);
  filename?: string;
  asyncOnClick?: boolean;
  onClick?: SyncClickHandler | AsyncClickHandler;
}

export interface DownloadProps extends CommonProps {
  data: Data;
  target?: string;
  specs?: string;
  replace?: string;
}

export class CSVLink extends React.Component<LinkProps> {
  link: HTMLAnchorElement;
}
export class CSVDownload extends React.Component<DownloadProps> {}
