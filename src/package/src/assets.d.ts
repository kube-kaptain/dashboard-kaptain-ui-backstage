// SPDX-License-Identifier: MIT
// Copyright (c) 2025-2026 Kaptain contributors (Fred Cooke)
//
// A stylesheet imported from code arrives as its text: the build puts the
// text into the bundle, and the page adds it to the document itself.

declare module '*.css' {
  const text: string;
  export default text;
}
