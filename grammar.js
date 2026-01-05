/**
 * @file Tree-sitter grammar for Wren (https://wren.io)
 * @author Jeffrey Crochet <jlcrochet91@pm.me>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  ASSIGNMENT: 1,
  CONDITIONAL: 2,
  LOGICAL_OR: 3,
  LOGICAL_AND: 4,
  EQUALITY: 5,
  IS: 6,
  COMPARISON: 7,
  BITWISE_OR: 8,
  BITWISE_XOR: 9,
  BITWISE_AND: 10,
  BITWISE_SHIFT: 11,
  RANGE: 12,
  ADDITIVE: 13,
  MULTIPLICATIVE: 14,
  UNARY: 15,
  CALL: 16,
};

module.exports = grammar({
  name: "wren",

  extras: $ => [
    /[ \t\r]/,
    $.line_comment,
    $.block_comment,
  ],

  externals: $ => [
    $.block_comment,
    $.line_comment,
    $._slash,
    $._newline,
  ],

  word: $ => $.identifier,

  reserved: {
    global: $ => [
      'as',
      'break',
      'class',
      'construct',
      'continue',
      'else',
      'false',
      'for',
      'foreign',
      'if',
      'import',
      'in',
      'is',
      'null',
      'return',
      'static',
      'super',
      'this',
      'true',
      'var',
      'while',
    ],
  },

  conflicts: $ => [
    [$.block, $.block_argument, $.map],
    [$.block_argument, $.map],
    [$.block, $.block_argument],
  ],

  rules: {
    source_file: $ => seq(
      optional($._terminator),
      repeat(seq($._definition, $._terminator)),
      optional($._definition),
    ),

    _terminator: $ => repeat1($._newline),

    _definition: $ => choice(
      $.class_definition,
      $._statement,
    ),

    import_statement: $ => prec.right(seq(
      'import',
      field('module', $.string),
      optional($.import_clause),
    )),

    import_clause: $ => seq(
      'for',
      commaSep1($.import_variable),
    ),

    import_variable: $ => seq(
      field('name', $.identifier),
      optional(seq('as', field('alias', $.identifier))),
    ),

    class_definition: $ => seq(
      optional($.attribute),
      optional('foreign'),
      'class',
      field('name', $.identifier),
      optional(seq('is', field('superclass', $._superclass))),
      field('body', $.class_body),
    ),

    _superclass: $ => prec(10, choice(
      $.identifier,
      alias($.superclass_member_expression, $.member_expression),
    )),

    superclass_member_expression: $ => prec.left(PREC.CALL, seq(
      field('object', choice($.identifier, $.superclass_member_expression)),
      '.',
      field('property', $.identifier),
    )),

    attribute: $ => seq(
      '#',
      choice(
        $.identifier,
        seq($.identifier, '=', choice($.string, $.identifier, $.boolean, $.number)),
        $.attribute_group,
      ),
    ),

    attribute_group: $ => seq(
      $.identifier,
      '(',
      commaSep(choice(
        $.identifier,
        seq($.identifier, '=', choice($.string, $.identifier, $.boolean, $.number)),
      )),
      ')',
    ),

    _class_member: $ => choice(
      $.constructor_definition,
      $.method_definition,
      $.operator_method_definition,
      $.foreign_method,
    ),

    class_body: $ => seq(
      '{',
      optional($._terminator),
      repeat(seq($._class_member, $._terminator)),
      optional($._class_member),
      '}',
    ),

    constructor_definition: $ => seq(
      'construct',
      field('name', $.identifier),
      field('parameters', $.parameters),
      field('body', $.block),
    ),

    method_definition: $ => seq(
      optional('static'),
      field('name', choice($.identifier, $.setter)),
      optional(field('parameters', $.parameters)),
      field('body', $.block),
    ),

    setter: $ => seq($.identifier, '='),

    operator_method_definition: $ => seq(
      optional('static'),
      field('operator', $._operator),
      optional(field('parameters', $.parameters)),
      field('body', $.block),
    ),

    _operator: $ => choice(
      '-', '!', '~',
      '+', '*', alias($._slash, '/'), '%',
      '<', '>', '<=', '>=',
      '==', '!=',
      '&', '|', '^',
      '<<', '>>',
      '..', '...',
      $.subscript_operator,
      $.subscript_setter_operator,
    ),

    subscript_operator: $ => seq('[', commaSep1($.identifier), ']'),
    subscript_setter_operator: $ => seq('[', commaSep1($.identifier), ']='),

    foreign_method: $ => seq(
      'foreign',
      optional('static'),
      field('name', choice($.identifier, $.setter, $._operator)),
      optional(field('parameters', $.parameters)),
    ),

    parameters: $ => seq(
      '(',
      optional($._newline),
      optional(seq(
        $.identifier,
        repeat(seq(optional($._newline), ',', optional($._newline), $.identifier)),
        optional($._newline),
      )),
      ')',
    ),

    _statement: $ => choice(
      $.expression_statement,
      $.var_declaration,
      $.import_statement,
      $.if_statement,
      $.while_statement,
      $.for_statement,
      $.break_statement,
      $.continue_statement,
      $.return_statement,
      $.block,
    ),

    expression_statement: $ => $._expression,

    var_declaration: $ => seq(
      'var',
      field('name', $.identifier),
      optional(seq('=', field('value', $._expression))),
    ),

    if_statement: $ => prec.right(seq(
      'if',
      '(',
      field('condition', $._expression),
      ')',
      field('consequence', $._statement),
      optional(seq('else', field('alternative', $._statement))),
    )),

    while_statement: $ => seq(
      'while',
      '(',
      field('condition', $._expression),
      ')',
      field('body', $._statement),
    ),

    for_statement: $ => seq(
      'for',
      '(',
      field('variable', $.identifier),
      'in',
      field('iterator', $._expression),
      ')',
      field('body', $._statement),
    ),

    break_statement: $ => 'break',
    continue_statement: $ => 'continue',

    return_statement: $ => prec.right(seq(
      'return',
      optional($._expression),
    )),

    block: $ => prec.dynamic(-1, seq(
      '{',
      optional($._terminator),
      repeat(seq($._statement, $._terminator)),
      optional($._statement),
      '}',
    )),

    _expression: $ => choice(
      $.assignment_expression,
      $._non_assignment_expression,
    ),

    _non_assignment_expression: $ => choice(
      $.conditional_expression,
      $.binary_expression,
      $.unary_expression,
      $.call_expression,
      $.subscript_expression,
      $.member_expression,
      $._primary_expression,
      $.block_argument,
    ),

    assignment_expression: $ => prec.right(PREC.ASSIGNMENT, seq(
      field('left', choice(
        $.identifier,
        $.field,
        $.static_field,
        $.subscript_expression,
        $.member_expression,
      )),
      '=',
      field('right', $._expression),
    )),

    conditional_expression: $ => prec.right(PREC.CONDITIONAL, seq(
      field('condition', $._non_assignment_expression),
      '?',
      field('consequence', $._expression),
      ':',
      field('alternative', $._expression),
    )),

    binary_expression: $ => choice(
      prec.left(PREC.LOGICAL_OR, seq($._expression, '||', $._expression)),
      prec.left(PREC.LOGICAL_AND, seq($._expression, '&&', $._expression)),
      prec.left(PREC.EQUALITY, seq($._expression, choice('==', '!='), $._expression)),
      prec.left(PREC.IS, seq($._expression, 'is', $._expression)),
      prec.left(PREC.COMPARISON, seq($._expression, choice('<', '>', '<=', '>='), $._expression)),
      prec.left(PREC.BITWISE_OR, seq($._expression, '|', $._expression)),
      prec.left(PREC.BITWISE_XOR, seq($._expression, '^', $._expression)),
      prec.left(PREC.BITWISE_AND, seq($._expression, '&', $._expression)),
      prec.left(PREC.BITWISE_SHIFT, seq($._expression, choice('<<', '>>'), $._expression)),
      prec.left(PREC.RANGE, seq($._expression, choice('..', '...'), $._expression)),
      prec.left(PREC.ADDITIVE, seq($._expression, choice('+', '-'), $._expression)),
      prec.left(PREC.MULTIPLICATIVE, seq($._expression, choice('*', alias($._slash, '/'), '%'), $._expression)),
    ),

    unary_expression: $ => prec(PREC.UNARY, seq(
      field('operator', choice('-', '!', '~')),
      field('argument', $._non_assignment_expression),
    )),

    call_expression: $ => prec.left(PREC.CALL, seq(
      field('function', $._non_assignment_expression),
      choice(
        seq(field('arguments', $.arguments), optional(field('block', $.block_argument))),
        field('block', $.block_argument),
      ),
    )),

    arguments: $ => seq(
      '(',
      optional($._newline),
      optional(seq(
        $._expression,
        repeat(seq(optional($._newline), ',', optional($._newline), $._expression)),
        optional($._newline),
      )),
      ')',
    ),

    block_argument: $ => seq(
      '{',
      optional(seq('|', commaSep1($.identifier), '|')),
      optional($._terminator),
      repeat(seq($._statement, $._terminator)),
      optional($._statement),
      '}',
    ),

    subscript_expression: $ => prec.left(PREC.CALL, seq(
      field('object', $._non_assignment_expression),
      '[',
      commaSep1($._expression),
      ']',
    )),

    member_expression: $ => prec.left(PREC.CALL, seq(
      field('object', $._non_assignment_expression),
      '.',
      field('property', $.identifier),
    )),

    _primary_expression: $ => choice(
      $.identifier,
      $.field,
      $.static_field,
      $.number,
      $.string,
      $.boolean,
      $.null,
      $.this,
      $.super_expression,
      $.list,
      $.map,
      $.parenthesized_expression,
    ),

    parenthesized_expression: $ => seq('(', $._expression, ')'),

    super_expression: $ => prec.right(seq(
      'super',
      optional(choice(
        seq('.', $.identifier, optional($.arguments)),
        $.arguments,
      )),
    )),

    identifier: $ => /[a-zA-Z][a-zA-Z0-9_]*/,

    field: $ => /_[a-zA-Z0-9][a-zA-Z0-9_]*/,
    static_field: $ => /__[a-zA-Z0-9_]+/,

    number: $ => token(choice(
      /0[xX][0-9a-fA-F]+/,
      /[0-9]+(\.[0-9]+)?([eE][+-]?[0-9]+)?/,
      /\.[0-9]+([eE][+-]?[0-9]+)?/,
    )),

    string: $ => choice(
      $._string_literal,
      $.raw_string,
    ),

    _string_literal: $ => seq(
      '"',
      repeat(choice(
        $.string_content,
        $.escape_sequence,
        $.interpolation,
      )),
      token.immediate('"'),
    ),

    string_content: $ => token.immediate(prec(100, /[^"\\%]+/)),

    escape_sequence: $ => token.immediate(seq(
      '\\',
      choice(
        /[0"%\\abefnrtv]/,
        /x[0-9a-fA-F]{2}/,
        /u[0-9a-fA-F]{4}/,
        /U[0-9a-fA-F]{8}/,
      ),
    )),

    interpolation: $ => seq(
      token.immediate('%('),
      $._expression,
      ')',
    ),

    raw_string: $ => seq(
      '"""',
      optional($.raw_string_content),
      token.immediate('"""'),
    ),

    raw_string_content: $ => token.immediate(repeat1(choice(
      /[^"]+/,
      /"[^"]/,
      /""[^"]/,
    ))),

    boolean: $ => choice('true', 'false'),
    null: $ => 'null',
    this: $ => 'this',

    list: $ => seq(
      '[',
      optional($._newline),
      optional(seq(
        $._expression,
        repeat(seq(optional($._newline), ',', optional($._newline), $._expression)),
        optional($._newline),
        optional(','),
      )),
      optional($._newline),
      ']',
    ),

    map: $ => prec.dynamic(1, seq(
      '{',
      optional($._newline),
      optional(seq(
        $.map_entry,
        repeat(seq(optional($._newline), ',', optional($._newline), $.map_entry)),
        optional($._newline),
        optional(','),
      )),
      optional($._newline),
      '}',
    )),

    map_entry: $ => seq(
      field('key', $._expression),
      ':',
      field('value', $._expression),
    ),
  },
});

/**
 * Creates a rule for a comma-separated list with at least one element
 * @param {Rule} rule
 * @returns {SeqRule}
 */
function commaSep1(rule) {
  return seq(rule, repeat(seq(',', rule)));
}

/**
 * Creates a rule for an optional comma-separated list
 * @param {Rule} rule
 * @returns {ChoiceRule}
 */
function commaSep(rule) {
  return optional(commaSep1(rule));
}
