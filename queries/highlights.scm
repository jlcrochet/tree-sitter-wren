; Keywords
[
  "as"
  "class"
  "construct"
  "else"
  "for"
  "foreign"
  "if"
  "import"
  "in"
  "is"
  "return"
  "static"
  "var"
  "while"
] @keyword

; Statements that are keywords themselves
(break_statement) @keyword
(continue_statement) @keyword

; Literals
(boolean) @constant.builtin
(null) @constant.builtin
(this) @variable.builtin
(super_expression "super" @variable.builtin)

(number) @number
(string) @string
(raw_string) @string
(string_content) @string
(raw_string_content) @string
(escape_sequence) @string.escape

; Interpolation
(interpolation
  "%(" @punctuation.special
  ")" @punctuation.special)

; Comments
[
  (line_comment)
  (block_comment)
] @comment

; Class definitions
(class_definition
  name: (identifier) @type)

(class_definition
  superclass: (identifier) @type)

(class_definition
  superclass: (member_expression
    property: (identifier) @type))

; Attributes
(attribute
  "#" @punctuation.special
  (identifier) @attribute)

(attribute_group
  (identifier) @attribute)

; Constructor definitions
(constructor_definition
  name: (identifier) @constructor)

; Method definitions
(method_definition
  name: (identifier) @function.method)

(method_definition
  name: (setter
    (identifier) @function.method))

(operator_method_definition
  operator: _ @function.method)

(foreign_method
  name: (identifier) @function.method)

(foreign_method
  name: (setter
    (identifier) @function.method))

; Parameters
(parameters
  (identifier) @variable.parameter)

(block_argument
  "|" @punctuation.delimiter
  (identifier) @variable.parameter
  "|" @punctuation.delimiter)

; Variables
(var_declaration
  name: (identifier) @variable)

(for_statement
  variable: (identifier) @variable)

(import_variable
  name: (identifier) @variable)

(import_variable
  alias: (identifier) @variable)

; Fields
[
  (field)
  (static_field)
] @variable.member

; Function calls
(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (member_expression
    property: (identifier) @function.method.call))

; Member access
(member_expression
  property: (identifier) @property)

; Subscript operators in method definitions
(subscript_operator
  (identifier) @variable.parameter)

(subscript_setter_operator
  (identifier) @variable.parameter)

; Operators
[
  "+"
  "-"
  "*"
  "/"
  "%"
  "=="
  "!="
  "<"
  ">"
  "<="
  ">="
  "&&"
  "||"
  "!"
  "~"
  "&"
  "|"
  "^"
  "<<"
  ">>"
  ".."
  "..."
  "="
  "?"
  ":"
] @operator

; Punctuation
[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

[
  ","
  "."
] @punctuation.delimiter
