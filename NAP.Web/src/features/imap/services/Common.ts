export function setFailureMessage(div: HTMLDivElement, failureMessage: string) {
    div.setAttribute("style", "height:100px; padding:20px;");
    div.textContent = `${failureMessage}`;
}