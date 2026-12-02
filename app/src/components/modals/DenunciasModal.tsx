import { useTranslation } from "react-i18next";

interface DenunciasModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function DenunciasModal({
  isOpen,
  onClose,
  onSuccess,
}: DenunciasModalProps) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div>
      {/* Conteúdo do modal Denuncias */}
      <button type="button" onClick={onClose}>
        {t("fechar", { defaultValue: "Fechar" })}
      </button>
    </div>
  );
}
