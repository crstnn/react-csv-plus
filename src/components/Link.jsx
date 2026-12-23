import React from 'react';
import { buildURI, toCSV } from '../core';
import {
  defaultProps as commonDefaultProps,
  propTypes as commonPropTypes
} from '../metaProps';

// give a started download time to read the blob
const revokeLater = uri => {
  if (uri && uri.startsWith('blob:')) {
    setTimeout(() => (window.URL || window.webkitURL).revokeObjectURL(uri), 40000);
  }
};

/**
 *
 * @example ../../sample-site/csvlink.example.md
 */
class CSVLink extends React.Component {
  static defaultProps = commonDefaultProps;
  static propTypes = commonPropTypes;

  constructor(props) {
    super(props);
    this.buildURI = this.buildURI.bind(this);
  }

  componentDidMount() {
    this.updateHref();
  }

  componentDidUpdate() {
    this.updateHref();
  }

  componentWillUnmount() {
    revokeLater(this.uri);
    this.uri = undefined;
  }

  buildURI() {
    return buildURI(...arguments);
  }

  getURI(data) {
    const { headers, separator, uFEFF, enclosingCharacter, escapeQuotes } = this.props;
    return this.buildURI(data, uFEFF, headers, separator, enclosingCharacter, escapeQuotes);
  }

  // Set after mount, not in render, so it also works on server-rendered links
  updateHref() {
    const { data } = this.props;
    const previous = this.uri;
    this.uri = typeof data === 'function' ? undefined : this.getURI(data);
    this.link.setAttribute('href', this.uri || '#');
    revokeLater(previous);
  }

  download() {
    const { data, filename } = this.props;
    return Promise.resolve(typeof data === 'function' ? data() : data).then(result => {
      const uri = this.getURI(result);
      const link = document.createElement('a');
      link.href = uri;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      revokeLater(uri);
    });
  }

  /**
   * In IE11 this method will trigger the file download
   */
  handleLegacy(event, isAsync = false) {
    // If this browser is IE 11, it does not support the `download` attribute
    if (window.navigator.msSaveOrOpenBlob) {
      // Stop the click propagation
      event.preventDefault();

      const {
        data,
        headers,
        separator,
        filename,
        enclosingCharacter,
        escapeQuotes,
        uFEFF
      } = this.props;

      const csvData = isAsync && typeof data === 'function' ? data() : data;

      let blob = new Blob([uFEFF ? '\uFEFF' : '', toCSV(csvData, headers, separator, enclosingCharacter, escapeQuotes)]);
      window.navigator.msSaveBlob(blob, filename);

      return false;
    }
  }

  handleAsyncClick(event) {
    event.preventDefault();

    const done = proceed => {
      if (proceed === false) return;
      if (window.navigator.msSaveOrOpenBlob) {
        this.handleLegacy(event, true);
        return;
      }
      return this.download();
    };

    this.props.onClick(event, done);
  }

  handleSyncClick(event) {
    const stopEvent = this.props.onClick(event) === false;
    if (stopEvent) {
      event.preventDefault();
      return;
    }
    this.handleDownload(event);
  }

  handleDownload(event) {
    if (typeof this.props.data === 'function') {
      event.preventDefault();
      return this.download();
    }
    this.handleLegacy(event);
  }

  handleClick() {
    return event => {
      if (typeof this.props.onClick === 'function') {
        return this.props.asyncOnClick
          ? this.handleAsyncClick(event)
          : this.handleSyncClick(event);
      }
      this.handleDownload(event);
    };
  }

  render() {
    const {
      data,
      headers,
      separator,
      filename,
      uFEFF,
      children,
      onClick,
      asyncOnClick,
      enclosingCharacter,
      escapeQuotes,
      ...rest
    } = this.props;

    return (
      <a
        download={filename}
        {...rest}
        ref={link => (this.link = link)}
        target="_self"
        href={undefined}
        onClick={this.handleClick()}
      >
        {children}
      </a>
    );
  }
}

export default CSVLink;
