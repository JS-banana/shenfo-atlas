import { describe, expect, it } from "vitest";
import { addTableLabels } from "./table-labels";

describe("addTableLabels", () => {
  it("injects data-label from thead th text onto each tbody td", () => {
    const input = `
      <p>导语</p>
      <table>
        <thead>
          <tr>
            <th>组合</th>
            <th><strong>左 → 中 → 右</strong>（观者视角）</th>
            <th> 现场怎么认 </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>横三世佛</strong></td>
            <td style="text-align:left">阿弥陀 → 释迦 → 药师</td>
            <td>看药器与莲台</td>
          </tr>
        </tbody>
      </table>
    `;

    const output = addTableLabels(input);
    expect(output).toContain(
      '<td data-label="组合"><strong>横三世佛</strong></td>',
    );
    expect(output).toContain(
      '<td style="text-align:left" data-label="左 → 中 → 右（观者视角）">阿弥陀 → 释迦 → 药师</td>',
    );
    expect(output).toContain('<td data-label="现场怎么认">看药器与莲台</td>');
  });

  it("handles multiple tables independently and ignores tables without thead", () => {
    const input = `
      <table><tbody><tr><td>无表头</td></tr></tbody></table>
      <table>
        <thead><tr><th>A &amp; B</th><th>"C"</th></tr></thead>
        <tbody>
          <tr><td>1</td><td>2</td><td>多余列</td></tr>
        </tbody>
      </table>
    `;

    const output = addTableLabels(input);
    expect(output).toContain("<td>无表头</td>");
    expect(output).toContain('<td data-label="A &amp; B">1</td>');
    expect(output).toContain('<td data-label="&quot;C&quot;">2</td>');
    expect(output).toContain("<td>多余列</td>");
  });
});
