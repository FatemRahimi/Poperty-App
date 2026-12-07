const fs = require('fs');
const path = require('path');

describe('Property Intelligence — search input text contrast', () => {
  const piCss = fs.readFileSync(path.join(__dirname, 'PropertyIntelligence.css'), 'utf8');
  const hubCss = fs.readFileSync(path.join(__dirname, 'AiInvestor.css'), 'utf8');
  const findCss = fs.readFileSync(path.join(__dirname, '../FindProperty.css'), 'utf8');
  const pickerCss = fs.readFileSync(
    path.join(__dirname, '../../components/ai/ExactPropertyPicker.css'),
    'utf8'
  );

  test('UK search locks typed text + background on focus and autofill', () => {
    expect(piCss).toMatch(
      /\.ai-workspace \.pi-selector \.pi-uk-search-form [\s\S]*?-webkit-text-fill-color:\s*#0f172a/
    );
    expect(piCss).toMatch(
      /\.pi-uk-search-input:focus[\s\S]*?background-color:\s*#ffffff[\s\S]*?color:\s*#0f172a/
    );
    expect(piCss).toMatch(
      /\.pi-uk-search-input:-webkit-autofill[\s\S]*?-webkit-text-fill-color:\s*#0f172a/
    );
    expect(piCss).toMatch(
      /\.pi-uk-search-input::placeholder[\s\S]*?color:\s*#94a3b8/
    );
  });

  test('browse search keeps light field contrast under AddRent focus rules', () => {
    expect(piCss).toMatch(
      /\.pi-search-row [\s\S]*?input\[type="search"\]:focus[\s\S]*?background-color:\s*#ffffff[\s\S]*?color:\s*#0f172a/
    );
    expect(piCss).toMatch(
      /\.pi-search-row [\s\S]*?::placeholder[\s\S]*?-webkit-text-fill-color:\s*#64748b/
    );
  });

  test('AI Investor landing cards keep a visible keyboard focus and no search field', () => {
    expect(hubCss).toMatch(/\.aii-card:focus-visible/);
    expect(hubCss).not.toMatch(/input/);
  });

  test('FindProperty location search uses dark text on light surface', () => {
    expect(findCss).toMatch(
      /\.find-property-page \.location-input \{[\s\S]*?color:\s*#1e293b/
    );
    expect(findCss).toMatch(
      /\.find-property-page \.location-input:focus \{[\s\S]*?color:\s*#1e293b/
    );
  });

  test('ExactPropertyPicker remains selection list (no free-text search field)', () => {
    expect(pickerCss).toMatch(/\.epp-row/);
    expect(pickerCss).not.toMatch(/input\[type=["'](text|search)["']\]/);
  });
});
